import type { CompanyFlow } from "../../auth/company-flow";
import { decideGuard, type GuardInput } from "./guard";

const base: GuardInput = { area: "candidate", status: "signedIn", platformAdmin: false, banned: null, companyFlow: null };
const ready: CompanyFlow = { step: "ready", orgId: "org-1" };

describe("decideGuard", () => {
  it("espera enquanto a sessão carrega e mostra a entrada quando não há login", () => {
    expect(decideGuard({ ...base, status: "loading" })).toEqual({ kind: "wait" });
    expect(decideGuard({ ...base, status: "signedOut" })).toEqual({ kind: "entry" });
  });

  it("conta desativada e Maaxis fora do ar têm tela própria", () => {
    expect(decideGuard({ ...base, status: "disabled" })).toEqual({ kind: "problem", problem: "disabled" });
    expect(decideGuard({ ...base, status: "unavailable" })).toEqual({ kind: "problem", problem: "unavailable" });
  });

  it("o cadastro da empresa só pede login", () => {
    expect(decideGuard({ ...base, area: "account" })).toEqual({ kind: "allow" });
  });

  it("a plataforma só abre para a equipe Maaxis", () => {
    expect(decideGuard({ ...base, area: "platform" })).toEqual({ kind: "redirect-home" });
    expect(decideGuard({ ...base, area: "platform", platformAdmin: true })).toEqual({ kind: "allow" });
  });

  it("conta bloqueada vê o motivo na área do candidato", () => {
    expect(decideGuard({ ...base, banned: { reason: "Perfil falso" } })).toEqual({ kind: "banned", reason: "Perfil falso" });
    expect(decideGuard(base)).toEqual({ kind: "allow" });
  });

  it("na área da empresa, o fluxo da empresa decide", () => {
    expect(decideGuard({ ...base, area: "company" })).toEqual({ kind: "wait" });
    expect(decideGuard({ ...base, area: "company", companyFlow: ready })).toEqual({ kind: "allow" });
    const onboarding: CompanyFlow = { step: "onboarding" };
    expect(decideGuard({ ...base, area: "company", companyFlow: onboarding })).toEqual({ kind: "company-flow", flow: onboarding });
    const suspended: CompanyFlow = { step: "suspended", orgId: "org-1" };
    expect(decideGuard({ ...base, area: "company", companyFlow: suspended })).toEqual({ kind: "company-flow", flow: suspended });
  });

  it("a conta bloqueada no Profyla não impede a área da empresa", () => {
    expect(decideGuard({ ...base, area: "company", banned: { reason: null }, companyFlow: ready })).toEqual({ kind: "allow" });
  });
});
