import { portalAccountUrl, portalBase, portalCompanyUrl } from "./portal";

describe("links do portal da conta Maaxis", () => {
  it("tira a barra final e abre a página da conta deste app", () => {
    expect(portalBase("https://conta.maaxis.test///")).toBe("https://conta.maaxis.test");
    expect(portalAccountUrl("https://conta.maaxis.test/", "profyla-web")).toBe("https://conta.maaxis.test/conta/profyla-web");
  });

  it("monta a página da empresa, com equipe ou plano", () => {
    expect(portalCompanyUrl("https://conta.maaxis.test", "org-1")).toBe("https://conta.maaxis.test/empresas/org-1");
    expect(portalCompanyUrl("https://conta.maaxis.test", "org-1", "equipe")).toBe("https://conta.maaxis.test/empresas/org-1/equipe");
  });

  it("sem portal configurado, não há link", () => {
    expect(portalAccountUrl("", "profyla-web")).toBe("");
    expect(portalAccountUrl(undefined, "profyla-web")).toBe("");
    expect(portalCompanyUrl(null, "org-1", "plano")).toBe("");
  });
});
