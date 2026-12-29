import type { Me } from "../services/me/dto";
import type { PlanLimitInfo } from "./api-error";

/** WhatsApp da M.A. Axis (contrato de integração §9). */
export const AXIS_WHATSAPP = "5562994069668";

export const PREMIUM_PLAN_KEY = "suporte-axis";

/** As funções e limites do Profyla no plano (chaves do direito, contrato §9). */
export const PLAN_FEATURE = {
  maxOpenProcesses: "profyla.max_open_processes",
  export: "profyla.export",
  talentPool: "profyla.talent_pool",
  inDepthDisc: "profyla.in_depth_disc",
} as const;

// Valores do plano gratuito para quando o direito da empresa ainda não chegou (os mesmos do servidor).
const FALLBACK: Record<string, boolean | number> = {
  [PLAN_FEATURE.maxOpenProcesses]: 1,
  [PLAN_FEATURE.export]: false,
  [PLAN_FEATURE.talentPool]: false,
  [PLAN_FEATURE.inDepthDisc]: false,
};

type PlanLike = Pick<Me.Plan, "features" | "effectivePlan" | "validUntil"> | null | undefined;

/** Valor da função no plano; chave que o servidor não mandou cai no valor do plano gratuito. */
export function featureValue(plan: PlanLike, key: string): unknown {
  const features = plan?.features;
  if (features && key in features) return features[key];
  return FALLBACK[key];
}

/** Função liga/desliga (exportar, banco de talentos) liberada no plano? */
export function featureEnabled(plan: PlanLike, key: string): boolean {
  return featureValue(plan, key) === true;
}

/** Quantos processos abertos o plano permite; `null` = sem limite (`-1`). */
export function openProcessLimit(plan: PlanLike): number | null {
  const value = featureValue(plan, PLAN_FEATURE.maxOpenProcesses);
  if (typeof value !== "number") return null;
  return value < 0 ? null : value;
}

export function isPremium(plan: PlanLike): boolean {
  return plan?.effectivePlan === PREMIUM_PLAN_KEY;
}

/** `31/12/2026`, no fuso de Brasília (a data não muda conforme o fuso do computador). */
export function formatPlanDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/** "Gratuito" ou "Suporte Axis até 31/12/2026". */
export function planLabel(plan: PlanLike): string {
  if (!isPremium(plan)) return "Gratuito";
  const until = plan?.validUntil ? formatPlanDate(plan.validUntil) : "";
  return until ? `Suporte Axis até ${until}` : "Suporte Axis";
}

const FEATURE_NAME: Record<string, string> = {
  [PLAN_FEATURE.export]: "A exportação de candidatos e processos",
  [PLAN_FEATURE.talentPool]: "O banco de talentos",
  [PLAN_FEATURE.inDepthDisc]: "O DISC aprofundado",
};

/** Frase para quem contrata: "Você chegou ao limite de 1 processo aberto do seu plano." */
export function planLimitText(info: PlanLimitInfo): string {
  if (info.feature === PLAN_FEATURE.maxOpenProcesses && info.limit !== null) {
    const noun = info.limit === 1 ? "processo aberto" : "processos abertos";
    return `Você chegou ao limite de ${info.limit} ${noun} do seu plano.`;
  }
  const name = info.feature ? FEATURE_NAME[info.feature] : undefined;
  if (name) return `${name} está disponível só no Suporte Axis.`;
  return "Este recurso está disponível só no Suporte Axis.";
}

export type PlanLimitCta = { label: string; href: string };

/** Botão do aviso de limite: "Falar com a M.A. Axis" (ou "Pedir ajuda ao Suporte Axis" quando a empresa já tem o Suporte). */
export function planLimitCta(plan: PlanLike, info: PlanLimitInfo, companyName: string): PlanLimitCta {
  const hasSupport = isPremium(plan);
  const what = info.feature ? ` (${info.feature})` : "";
  const text = hasSupport
    ? `Olá! Sou da empresa ${companyName} e preciso de ajuda com o plano do Profyla${what}.`
    : `Olá! Sou da empresa ${companyName} e quero conhecer o Suporte Axis para liberar mais no Profyla${what}.`;
  return {
    label: hasSupport ? "Pedir ajuda ao Suporte Axis" : "Falar com a M.A. Axis",
    href: `https://wa.me/${AXIS_WHATSAPP}?text=${encodeURIComponent(text)}`,
  };
}

/** `PlanLimitInfo` de uma função que o plano não tem (para mostrar o aviso sem esperar o servidor negar). */
export function lockedFeature(feature: string): PlanLimitInfo {
  return { feature, limit: null, current: null };
}
