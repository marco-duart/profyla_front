import { companyFixture, meFixture } from "../test/fixtures";
import {
  areaHome,
  areaOfPath,
  canOpenPath,
  decideAfterLogin,
  hasCompanyArea,
  readLastArea,
  rolesOf,
  writeLastArea,
} from "./areas";
import type { KeyValueStorage } from "./storage";

function memory(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

const company = meFixture({ companies: [companyFixture()] });
const pending = meFixture({ pendingActivation: [{ coreOrgId: "org-2", name: "Loja", whatsapp: null, logoUrl: null }] });
const candidate = meFixture({ candidate: { exists: true } });
const platform = meFixture({ platformAdmin: true });
const everything = meFixture({ candidate: { exists: true }, companies: [companyFixture()], platformAdmin: true });

describe("áreas do Profyla", () => {
  it("reconhece a área pelo endereço", () => {
    expect(areaOfPath("/staff/home")).toBe("company");
    expect(areaOfPath("/candidate")).toBe("candidate");
    expect(areaOfPath("/platform/users")).toBe("platform");
    expect(areaOfPath("/staffing")).toBeNull();
    expect(areaOfPath("/vagas")).toBeNull();
  });

  it("quem só tem conta Maaxis (sem papel nenhum) cai na área do candidato", () => {
    expect(rolesOf(meFixture())).toEqual(["candidate"]);
  });

  it("empresa ou Profyla a ativar contam como área da empresa", () => {
    expect(hasCompanyArea(company)).toBe(true);
    expect(hasCompanyArea(pending)).toBe(true);
    expect(rolesOf(pending)).toEqual(["company"]);
    expect(rolesOf(everything)).toEqual(["company", "platform", "candidate"]);
  });

  it("a área da plataforma só abre para quem é da equipe Maaxis", () => {
    expect(canOpenPath(candidate, "/platform/home")).toBe(false);
    expect(canOpenPath(platform, "/platform/home")).toBe(true);
    expect(canOpenPath(candidate, "/staff/jobs?x=1")).toBe(false);
    expect(canOpenPath(candidate, "/vagas/10")).toBe(true);
  });

  describe("depois do login", () => {
    it("volta para a página que a pessoa queria ver, se ela pode abrir", () => {
      expect(decideAfterLogin(candidate, "/vagas/10", null)).toEqual({ kind: "go", to: "/vagas/10" });
      expect(decideAfterLogin(company, "/staff/jobs", null)).toEqual({ kind: "go", to: "/staff/jobs" });
    });

    it("ignora o retorno quando a página é de uma área que a pessoa não tem", () => {
      expect(decideAfterLogin(candidate, "/platform/home", null)).toEqual({ kind: "go", to: areaHome("candidate") });
    });

    it("com um papel só, vai direto para a área dele", () => {
      expect(decideAfterLogin(company, "/", null)).toEqual({ kind: "go", to: "/staff/home" });
      expect(decideAfterLogin(pending, "/", null)).toEqual({ kind: "go", to: "/staff/home" });
      expect(decideAfterLogin(platform, "/", null)).toEqual({ kind: "go", to: "/platform/home" });
      expect(decideAfterLogin(meFixture(), "/", null)).toEqual({ kind: "go", to: "/candidate/home" });
    });

    it("com mais de um papel, usa a última área ou pergunta", () => {
      expect(decideAfterLogin(everything, "/", "platform")).toEqual({ kind: "go", to: "/platform/home" });
      expect(decideAfterLogin(everything, "/", null)).toEqual({ kind: "choose" });
      // Área lembrada que a pessoa não tem mais.
      expect(decideAfterLogin(company, "/", "platform")).toEqual({ kind: "go", to: "/staff/home" });
      expect(decideAfterLogin(meFixture({ candidate: { exists: true }, companies: [companyFixture()] }), "/", "platform")).toEqual({ kind: "choose" });
    });
  });

  it("lembra a última área e ignora valor estranho", () => {
    const storage = memory();
    expect(readLastArea(storage)).toBeNull();
    writeLastArea(storage, "company");
    expect(readLastArea(storage)).toBe("company");
    storage.setItem("profyla:lastArea", "admin");
    expect(readLastArea(storage)).toBeNull();
  });

  it("armazenamento quebrado não derruba nada", () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("bloqueado");
      },
      removeItem: () => {
        throw new Error("bloqueado");
      },
    };
    expect(readLastArea(broken)).toBeNull();
    expect(() => writeLastArea(broken, "candidate")).not.toThrow();
  });
});
