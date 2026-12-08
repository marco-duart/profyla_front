import type { CompanyProfile } from "../services/company/dto";
import { buildProfileUpdate, profileToForm } from "./company-profile";

const profile: CompanyProfile.Response = {
  id: 10,
  core_org_id: "org-1",
  company_name: "Padaria Pão Quente",
  legal_name: null,
  document_type: "CNPJ",
  document: "11222333000181",
  whatsapp: "5562994069668",
  contact_email: null,
  description: null,
  address: null,
  logo_url: null,
  sector: "Alimentação",
  company_size: 12,
  company_location: "Goiânia",
  org_status: "ACTIVE",
  role: "admin",
  plan: { plan_key: null, effective_plan: null, valid_until: null, features: {} },
};

describe("perfil da empresa", () => {
  it("preenche o formulário com máscaras", () => {
    expect(profileToForm(profile)).toEqual({
      company_name: "Padaria Pão Quente",
      document: "11.222.333/0001-81",
      whatsapp: "(62) 99406-9668",
      sector: "Alimentação",
      company_size: "12",
      company_location: "Goiânia",
    });
  });

  it("manda só o que mudou", () => {
    const original = profileToForm(profile);
    const result = buildProfileUpdate(original, { ...original, sector: "Padaria", company_size: "15" });
    expect(result).toEqual({ ok: true, params: { sector: "Padaria", company_size: 15 } });
  });

  it("sem mudança, não há nada a enviar", () => {
    const original = profileToForm(profile);
    expect(buildProfileUpdate(original, { ...original })).toEqual({ ok: true, params: {} });
  });

  it("dados da conta Maaxis: nome, CNPJ e WhatsApp", () => {
    const original = profileToForm(profile);
    const result = buildProfileUpdate(original, {
      ...original,
      company_name: "Nova Padaria",
      document: "11.444.777/0001-61",
      whatsapp: "(62) 3333-4444",
    });
    expect(result).toEqual({
      ok: true,
      params: { company_name: "Nova Padaria", document: "11444777000161", document_type: "CNPJ", whatsapp: "556233334444" },
    });
  });

  it("recusa CNPJ, WhatsApp, nome e porte inválidos", () => {
    const original = profileToForm(profile);
    const result = buildProfileUpdate(original, {
      ...original,
      company_name: "A",
      document: "11.222.333/0001-82",
      whatsapp: "12",
      company_size: "0",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["company_name", "company_size", "document", "whatsapp"]);
  });
});
