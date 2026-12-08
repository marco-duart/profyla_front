import { portalBase, portalCompanyUrl, portalPrivacyUrl } from "./portal";

describe("links do portal da conta Maaxis", () => {
  it("tira a barra final e abre a privacidade", () => {
    expect(portalBase("https://conta.maaxis.test///")).toBe("https://conta.maaxis.test");
    expect(portalPrivacyUrl("https://conta.maaxis.test/")).toBe("https://conta.maaxis.test/privacidade");
  });

  it("monta a página da empresa, com equipe ou plano", () => {
    expect(portalCompanyUrl("https://conta.maaxis.test", "org-1")).toBe("https://conta.maaxis.test/empresas/org-1");
    expect(portalCompanyUrl("https://conta.maaxis.test", "org-1", "equipe")).toBe("https://conta.maaxis.test/empresas/org-1/equipe");
  });

  it("sem portal configurado, não há link", () => {
    expect(portalPrivacyUrl("")).toBe("");
    expect(portalPrivacyUrl(undefined)).toBe("");
    expect(portalCompanyUrl(null, "org-1", "plano")).toBe("");
  });
});
