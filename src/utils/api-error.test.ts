import { apiError } from "../test/fixtures";
import {
  getApiErrorCode,
  getApiErrorMessage,
  getApiErrorStatus,
  orgProblemFromError,
  parseAccountBanned,
  parsePlanLimit,
} from "./api-error";

describe("api error parsing", () => {
  it("reads the standard { error: { code, message } } shape", () => {
    const error = apiError(404, { error: { code: "not_found", message: "Registro não encontrado." } });
    expect(getApiErrorMessage(error, "fallback")).toBe("Registro não encontrado.");
    expect(getApiErrorCode(error)).toBe("not_found");
    expect(getApiErrorStatus(error)).toBe(404);
  });

  it("reads the code at the top of the body too (contrato Maaxis)", () => {
    expect(getApiErrorCode(apiError(403, { code: "PLAN_LIMIT", message: "x" }))).toBe("PLAN_LIMIT");
  });

  it("still reads legacy strings and lists of messages", () => {
    expect(getApiErrorMessage(apiError(422, { errors: ["CPF inválido", "Nome curto"] }), "x")).toBe("CPF inválido Nome curto");
    expect(getApiErrorMessage(apiError(422, { errors: { full_messages: ["CPF inválido"] } }), "x")).toBe("CPF inválido");
    expect(getApiErrorMessage(apiError(422, { error: "texto antigo" }), "x")).toBe("texto antigo");
  });

  it("uses the fallback when there is nothing to show", () => {
    expect(getApiErrorMessage(apiError(500, {}), "fallback")).toBe("fallback");
    expect(getApiErrorMessage("boom", "fallback")).toBe("fallback");
    expect(getApiErrorCode(new Error("x"))).toBeUndefined();
  });

  it("troca as mensagens técnicas de conta e empresa por texto simples, sem jargão", () => {
    const suspended = apiError(423, { error: { code: "ORG_SUSPENDED", message: "organization suspended" } });
    expect(getApiErrorMessage(suspended, "x")).toBe("Conta suspensa. Fale com a M.A. Axis.");
    const taken = apiError(409, { error: { code: "ORG_DOCUMENT_TAKEN", message: "document taken" } });
    expect(getApiErrorMessage(taken, "x")).toBe("Já existe uma empresa cadastrada com esse CNPJ ou CPF.");
    for (const code of ["UNAUTHENTICATED", "ACCOUNT_DISABLED", "MAAXIS_UNAVAILABLE", "APP_NOT_ACTIVE", "NOT_A_MEMBER", "ORG_REQUIRED"]) {
      const text = getApiErrorMessage(apiError(400, { error: { code, message: "raw" } }), "x");
      expect(text).not.toMatch(/token|oidc|organiza/i);
    }
  });

  describe("PLAN_LIMIT", () => {
    it("lê a função, o limite e quanto já foi usado", () => {
      const error = apiError(403, {
        error: { code: "PLAN_LIMIT", message: "x" },
        code: "PLAN_LIMIT",
        feature: "profyla.max_open_processes",
        limit: 1,
        current: 1,
      });
      expect(parsePlanLimit(error)).toEqual({ feature: "profyla.max_open_processes", limit: 1, current: 1 });
    });

    it("aceita a resposta sem os detalhes e ignora outros erros", () => {
      expect(parsePlanLimit(apiError(403, { code: "PLAN_LIMIT" }))).toEqual({ feature: null, limit: null, current: null });
      expect(parsePlanLimit(apiError(403, { code: "NOT_A_MEMBER" }))).toBeNull();
      expect(parsePlanLimit(apiError(422, { code: "PLAN_LIMIT" }))).toBeNull();
      expect(parsePlanLimit(new Error("x"))).toBeNull();
    });
  });

  describe("problemas com a empresa em uso", () => {
    it.each([
      [423, "ORG_SUSPENDED", "suspended"],
      [409, "APP_NOT_ACTIVE", "app-inactive"],
      [403, "NOT_A_MEMBER", "not-a-member"],
      [400, "ORG_REQUIRED", "org-required"],
    ])("%s %s vira %s", (status, code, expected) => {
      expect(orgProblemFromError(apiError(status, { error: { code, message: "x" } }))).toBe(expected);
    });

    it("o mesmo código com outro status, ou outro erro, não conta", () => {
      expect(orgProblemFromError(apiError(500, { error: { code: "ORG_SUSPENDED", message: "x" } }))).toBeNull();
      expect(orgProblemFromError(apiError(403, { error: { code: "PLAN_LIMIT", message: "x" } }))).toBeNull();
    });
  });

  describe("ACCOUNT_BANNED", () => {
    it("lê o motivo (ou vem sem)", () => {
      expect(parseAccountBanned(apiError(403, { code: "ACCOUNT_BANNED", reason: "Perfil falso" }))).toEqual({ reason: "Perfil falso" });
      expect(parseAccountBanned(apiError(403, { code: "ACCOUNT_BANNED" }))).toEqual({ reason: null });
    });

    it("outro erro 403 não é bloqueio", () => {
      expect(parseAccountBanned(apiError(403, { code: "NOT_A_MEMBER" }))).toBeNull();
    });
  });
});
