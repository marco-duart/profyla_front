import type { Area } from "../../auth/areas";
import type { CompanyFlow } from "../../auth/company-flow";
import type { Me } from "../../services/me/dto";

export type GuardAction =
  | { kind: "wait" }
  /** Sem sessão: mostra "Entrar" / "Criar conta grátis" e volta para esta página depois. */
  | { kind: "entry" }
  | { kind: "problem"; problem: "disabled" | "unavailable" }
  /** Sem o papel desta área: volta para o início. */
  | { kind: "redirect-home" }
  | { kind: "banned"; reason: string | null }
  | { kind: "company-flow"; flow: Exclude<CompanyFlow, { step: "ready" }> }
  | { kind: "allow" };

/** `account`: qualquer pessoa com login (cadastro da empresa), sem exigir papel nenhum. */
export type GuardArea = Area | "account";

export interface GuardInput {
  area: GuardArea;
  status: Me.Status;
  platformAdmin: boolean;
  banned: { reason: string | null } | null;
  companyFlow: CompanyFlow | null;
}

/** O que uma rota protegida faz em cada situação da sessão. */
export function decideGuard({ area, status, platformAdmin, banned, companyFlow }: GuardInput): GuardAction {
  if (status === "loading") return { kind: "wait" };
  if (status === "signedOut") return { kind: "entry" };
  if (status === "disabled" || status === "unavailable") return { kind: "problem", problem: status };

  if (area === "account") return { kind: "allow" };
  if (area === "platform") return platformAdmin ? { kind: "allow" } : { kind: "redirect-home" };
  if (area === "candidate") return banned ? { kind: "banned", reason: banned.reason } : { kind: "allow" };

  if (!companyFlow) return { kind: "wait" };
  return companyFlow.step === "ready" ? { kind: "allow" } : { kind: "company-flow", flow: companyFlow };
}
