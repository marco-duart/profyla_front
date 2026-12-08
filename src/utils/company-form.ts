import type { Organization } from "../services/organizations/dto";
import { isValidCnpj, normalizeWhatsapp, onlyDigits } from "./masks";

export type CompanyFormValues = { name: string; whatsapp: string; cnpj: string };

export type CompanyFormResult =
  | { ok: true; params: Organization.CreateParams }
  | { ok: false; errors: Partial<Record<keyof CompanyFormValues, string>> };

/**
 * Confere o "Cadastre a sua empresa" (nome, WhatsApp e CNPJ) e monta o corpo da chamada.
 * O CNPJ é opcional, mas se vier precisa estar certo.
 */
export function validateCompanyForm(values: CompanyFormValues): CompanyFormResult {
  const errors: Partial<Record<keyof CompanyFormValues, string>> = {};
  const name = values.name.trim();
  const whatsapp = normalizeWhatsapp(values.whatsapp);
  const cnpj = onlyDigits(values.cnpj);

  if (name.length < 2) errors.name = "Digite o nome da empresa com pelo menos 2 letras.";
  if (!whatsapp) errors.whatsapp = "Digite um WhatsApp válido, com DDD.";
  if (cnpj && !isValidCnpj(cnpj)) errors.cnpj = "Esse CNPJ não parece certo. Confira os números.";

  if (Object.keys(errors).length > 0 || !whatsapp) return { ok: false, errors };

  return {
    ok: true,
    params: { company_name: name, whatsapp, ...(cnpj ? { document: cnpj, document_type: "CNPJ" as const } : {}) },
  };
}
