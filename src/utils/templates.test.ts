import { canDuplicateTemplate, canEditTemplate, isGlobalTemplate, TEMPLATE_BADGE } from "./templates";

describe("modelos de formulário e de prova", () => {
  it("o detalhe diz `global`; a lista diz company_id nulo", () => {
    expect(isGlobalTemplate({ global: true })).toBe(true);
    expect(isGlobalTemplate({ global: false, company_id: null })).toBe(false);
    expect(isGlobalTemplate({ company_id: null })).toBe(true);
    expect(isGlobalTemplate({ company_id: 4 })).toBe(false);
    expect(TEMPLATE_BADGE).toBe("Modelo Profyla");
  });

  it("na empresa, só o administrador edita, e só o que é da empresa", () => {
    expect(canEditTemplate({ company_id: 4 }, "company", true)).toBe(true);
    expect(canEditTemplate({ company_id: 4 }, "company", false)).toBe(false);
    expect(canEditTemplate({ company_id: null }, "company", true)).toBe(false);
  });

  it("na plataforma, a equipe Maaxis edita os modelos globais", () => {
    expect(canEditTemplate({ company_id: null }, "platform", false)).toBe(true);
  });

  it("duplicar para a empresa é coisa de administrador da empresa", () => {
    expect(canDuplicateTemplate("company", true)).toBe(true);
    expect(canDuplicateTemplate("company", false)).toBe(false);
    expect(canDuplicateTemplate("platform", true)).toBe(false);
  });
});
