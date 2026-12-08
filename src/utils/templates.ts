/** Modelo de formulário ou de prova: o detalhe traz `global`; a lista traz `company_id` (nulo = modelo da plataforma). */
export type TemplateLike = { global?: boolean; company_id?: number | null };

/** Modelo da plataforma ("Modelo Profyla"): a empresa só lê e duplica. */
export function isGlobalTemplate(item: TemplateLike): boolean {
  if (typeof item.global === "boolean") return item.global;
  return item.company_id === null;
}

export const TEMPLATE_BADGE = "Modelo Profyla";

/** Modelo que a pessoa pode editar ou apagar neste contexto: na plataforma só os globais; na empresa só os dela. */
export function canEditTemplate(item: TemplateLike, scope: "company" | "platform", isAdmin: boolean): boolean {
  if (scope === "platform") return true;
  return isAdmin && !isGlobalTemplate(item);
}

/** Pode duplicar para a empresa (só administradores da empresa). */
export function canDuplicateTemplate(scope: "company" | "platform", isAdmin: boolean): boolean {
  return scope === "company" && isAdmin;
}
