import axios from "axios";

type ErrorBody = {
  error?: string | { code?: string; message?: string; details?: unknown };
  errors?: string[] | { full_messages?: string[] };
  // Os erros do contrato Maaxis também trazem estes campos no topo do JSON.
  code?: string;
  message?: string;
  feature?: string;
  limit?: number;
  current?: number;
  reason?: string;
};

function bodyOf(error: unknown): ErrorBody | undefined {
  if (!axios.isAxiosError(error)) return undefined;
  const data = error.response?.data;
  return data && typeof data === "object" ? (data as ErrorBody) : undefined;
}

// Textos dos erros de conta e de empresa (a mensagem do servidor é técnica demais para alguns).
const CODE_MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: "Sua sessão acabou. Entre de novo para continuar.",
  ACCOUNT_DISABLED: "Esta conta está desativada. Fale com o suporte do Profyla se achar que é um engano.",
  MAAXIS_UNAVAILABLE: "Não conseguimos confirmar os dados da sua conta agora. Tente de novo em instantes.",
  ORG_SUSPENDED: "Conta suspensa. Fale com a M.A. Axis.",
  APP_NOT_ACTIVE: "O Profyla não está ativo para esta empresa.",
  NOT_A_MEMBER: "Você não faz parte desta empresa.",
  ORG_REQUIRED: "Escolha a empresa para continuar.",
  ORG_DOCUMENT_TAKEN: "Já existe uma empresa cadastrada com esse CNPJ ou CPF.",
  ALREADY_MEMBER: "Essa pessoa já faz parte da equipe.",
};

function messageFromBody(body: ErrorBody | undefined): string | undefined {
  if (!body) return undefined;

  const code = typeof body.error === "object" ? body.error?.code : body.code;
  if (code && CODE_MESSAGES[code]) return CODE_MESSAGES[code];

  if (typeof body.error === "string") return body.error;
  if (typeof body.error?.message === "string") return body.error.message;

  if (Array.isArray(body.errors)) return body.errors.join(" ");
  if (Array.isArray(body.errors?.full_messages)) return body.errors.full_messages.join(" ");

  return typeof body.message === "string" ? body.message : undefined;
}

export function getApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (axios.isAxiosError(error)) {
    return messageFromBody(bodyOf(error)) || fallbackMessage;
  }

  if (error instanceof Error) {
    return error.message || fallbackMessage;
  }

  return fallbackMessage;
}

/** Mensagens por campo (`error.details`) de um erro de validação da API. */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  const body = bodyOf(error);
  const details = typeof body?.error === "object" ? body.error?.details : undefined;
  if (!details || typeof details !== "object") return {};

  return Object.fromEntries(
    Object.entries(details).flatMap(([field, messages]) =>
      Array.isArray(messages) && messages.length > 0 ? [[field, messages.join(" ")]] : [],
    ),
  );
}

// Stable machine-readable code of an API error ({ error: { code } } ou `code` no topo), when present.
export function getApiErrorCode(error: unknown): string | undefined {
  const body = bodyOf(error);
  if (!body) return undefined;
  if (typeof body.error === "object" && typeof body.error?.code === "string") return body.error.code;
  return typeof body.code === "string" ? body.code : undefined;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

/** O pedido nem chegou ao servidor (sem internet, servidor fora do ar, tempo esgotado). */
export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response === undefined && error.request !== undefined;
}

// ---- Limites do plano (`403 PLAN_LIMIT`) -------------------------------------------------------------------------

export type PlanLimitInfo = {
  feature: string | null;
  limit: number | null;
  current: number | null;
};

/** Dados do `403 PLAN_LIMIT`, ou `null` se o erro é outro. */
export function parsePlanLimit(error: unknown): PlanLimitInfo | null {
  if (getApiErrorStatus(error) !== 403 || getApiErrorCode(error) !== "PLAN_LIMIT") return null;
  const body = bodyOf(error);
  return {
    feature: typeof body?.feature === "string" ? body.feature : null,
    limit: typeof body?.limit === "number" ? body.limit : null,
    current: typeof body?.current === "number" ? body.current : null,
  };
}

// ---- Problemas com a empresa em uso -------------------------------------------------------------------------------

/** O que a API disse sobre a empresa em uso (rotas da área da empresa). */
export type OrgProblem =
  | "suspended" // 423 ORG_SUSPENDED
  | "app-inactive" // 409 APP_NOT_ACTIVE
  | "not-a-member" // 403 NOT_A_MEMBER
  | "org-required"; // 400 ORG_REQUIRED

export function orgProblemFromError(error: unknown): OrgProblem | null {
  const code = getApiErrorCode(error);
  const status = getApiErrorStatus(error);
  if (code === "ORG_SUSPENDED" && status === 423) return "suspended";
  if (code === "APP_NOT_ACTIVE" && status === 409) return "app-inactive";
  if (code === "NOT_A_MEMBER" && status === 403) return "not-a-member";
  if (code === "ORG_REQUIRED" && status === 400) return "org-required";
  return null;
}

/** Motivo do `403 ACCOUNT_BANNED` (moderação do Profyla), ou `null` se o erro é outro. */
export function parseAccountBanned(error: unknown): { reason: string | null } | null {
  if (getApiErrorStatus(error) !== 403 || getApiErrorCode(error) !== "ACCOUNT_BANNED") return null;
  const reason = bodyOf(error)?.reason;
  return { reason: typeof reason === "string" && reason ? reason : null };
}
