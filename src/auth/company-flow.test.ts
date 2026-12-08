import { companyFixture, meFixture } from "../test/fixtures";
import { decideCompanyFlow } from "./company-flow";

const one = meFixture({ companies: [companyFixture()] });
const two = meFixture({ companies: [companyFixture(), companyFixture({ id: 11, coreOrgId: "org-2", name: "Loja Azul" })] });

describe("decideCompanyFlow", () => {
  it("sem empresa, pede o cadastro da empresa", () => {
    expect(decideCompanyFlow({ me: meFixture(), storedOrgId: null, problem: null })).toEqual({ step: "onboarding" });
    // Só ter o Profyla a ativar ainda não é ter empresa em uso.
    const pending = meFixture({ pendingActivation: [{ coreOrgId: "o", name: "X", whatsapp: null, logoUrl: null }] });
    expect(decideCompanyFlow({ me: pending, storedOrgId: null, problem: null })).toEqual({ step: "onboarding" });
  });

  it("uma empresa só entra direto", () => {
    expect(decideCompanyFlow({ me: one, storedOrgId: null, problem: null })).toEqual({ step: "ready", orgId: "org-1" });
  });

  it("mais de uma empresa pede a escolha, e lembra a escolhida", () => {
    expect(decideCompanyFlow({ me: two, storedOrgId: null, problem: null })).toEqual({ step: "choose-company" });
    expect(decideCompanyFlow({ me: two, storedOrgId: "org-2", problem: null })).toEqual({ step: "ready", orgId: "org-2" });
    // Empresa lembrada de outra conta: ignora.
    expect(decideCompanyFlow({ me: two, storedOrgId: "outra", problem: null })).toEqual({ step: "choose-company" });
  });

  it("empresa suspensa bloqueia, pelo status ou pelo erro da API", () => {
    const suspended = meFixture({ companies: [companyFixture({ orgStatus: "SUSPENDED" })] });
    expect(decideCompanyFlow({ me: suspended, storedOrgId: null, problem: null })).toEqual({ step: "suspended", orgId: "org-1" });
    expect(decideCompanyFlow({ me: one, storedOrgId: null, problem: "suspended" })).toEqual({ step: "suspended", orgId: "org-1" });
  });

  it("Profyla desativado, sem vínculo e empresa não informada têm tela própria", () => {
    expect(decideCompanyFlow({ me: one, storedOrgId: null, problem: "app-inactive" })).toEqual({ step: "app-inactive", orgId: "org-1" });
    expect(decideCompanyFlow({ me: one, storedOrgId: null, problem: "not-a-member" })).toEqual({ step: "not-a-member", orgId: "org-1" });
    expect(decideCompanyFlow({ me: one, storedOrgId: null, problem: "org-required" })).toEqual({ step: "choose-company" });
  });
});
