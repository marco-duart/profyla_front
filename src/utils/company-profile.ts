import type { CompanyProfile } from "../services/company/dto";
import { isValidCnpj, maskCnpj, normalizeWhatsapp, onlyDigits, phoneForInput } from "./masks";

export type ProfileFormValues = {
  company_name: string;
  document: string;
  whatsapp: string;
  sector: string;
  company_size: string;
  company_location: string;
};

/** Valores do formulário a partir do perfil que o servidor devolveu. */
export function profileToForm(profile: CompanyProfile.Response): ProfileFormValues {
  return {
    company_name: profile.company_name ?? "",
    document: profile.document ? maskCnpj(profile.document) : "",
    whatsapp: phoneForInput(profile.whatsapp),
    sector: profile.sector ?? "",
    company_size: profile.company_size === null || profile.company_size === undefined ? "" : String(profile.company_size),
    company_location: profile.company_location ?? "",
  };
}

export type ProfileFormResult =
  | { ok: true; params: CompanyProfile.UpdateParams }
  | { ok: false; errors: Partial<Record<keyof ProfileFormValues, string>> };

/**
 * Monta só o que mudou (o servidor recusa um PATCH vazio) e confere os campos.
 * Os campos da conta Maaxis (nome, CNPJ, WhatsApp) vão ao Core; setor, porte e local são do Profyla.
 */
export function buildProfileUpdate(original: ProfileFormValues, values: ProfileFormValues): ProfileFormResult {
  const errors: Partial<Record<keyof ProfileFormValues, string>> = {};
  const params: CompanyProfile.UpdateParams = {};

  if (values.company_name.trim() !== original.company_name.trim()) {
    if (values.company_name.trim().length < 2) errors.company_name = "Digite o nome da empresa com pelo menos 2 letras.";
    else params.company_name = values.company_name.trim();
  }

  if (onlyDigits(values.document) !== onlyDigits(original.document)) {
    const digits = onlyDigits(values.document);
    if (digits && !isValidCnpj(digits)) errors.document = "Esse CNPJ não parece certo. Confira os números.";
    else if (digits) {
      params.document = digits;
      params.document_type = "CNPJ";
    }
  }

  if (onlyDigits(values.whatsapp) !== onlyDigits(original.whatsapp)) {
    const whatsapp = normalizeWhatsapp(values.whatsapp);
    if (!whatsapp) errors.whatsapp = "Digite um WhatsApp válido, com DDD.";
    else params.whatsapp = whatsapp;
  }

  if (values.sector.trim() !== original.sector.trim()) params.sector = values.sector.trim();
  if (values.company_location.trim() !== original.company_location.trim()) params.company_location = values.company_location.trim();

  if (values.company_size.trim() !== original.company_size.trim()) {
    const size = Number(values.company_size);
    if (!Number.isInteger(size) || size < 1) errors.company_size = "Informe quantas pessoas trabalham na empresa (um número inteiro).";
    else params.company_size = size;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, params };
}
