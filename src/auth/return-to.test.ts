import { safeReturnTo } from "./return-to";

describe("safeReturnTo", () => {
  it("aceita caminhos do próprio site, com busca", () => {
    expect(safeReturnTo("/vagas/10")).toBe("/vagas/10");
    expect(safeReturnTo("/staff/jobs?page=2")).toBe("/staff/jobs?page=2");
  });

  it("recusa endereços de outro site e truques de barra", () => {
    expect(safeReturnTo("https://evil.test/x")).toBe("/");
    expect(safeReturnTo("//evil.test/x")).toBe("/");
    expect(safeReturnTo("/\\evil.test")).toBe("/");
    expect(safeReturnTo("javascript:alert(1)")).toBe("/");
  });

  it("recusa o que não é texto e a própria volta do login (evita laço)", () => {
    expect(safeReturnTo(undefined)).toBe("/");
    expect(safeReturnTo(42)).toBe("/");
    expect(safeReturnTo("/auth/callback?code=1")).toBe("/");
    expect(safeReturnTo("/entrar")).toBe("/");
  });
});
