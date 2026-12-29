import { clearSignedOut, markAccountRemoved, markSignedOut, removedAccount, wasSignedOut } from "./signed-out-flag";

const storage = () => window.sessionStorage;

const brokenStorage = {
  getItem: () => { throw new Error("bloqueado"); },
  setItem: () => { throw new Error("bloqueado"); },
  removeItem: () => { throw new Error("bloqueado"); },
};

describe("recados que atravessam a saída", () => {
  beforeEach(() => storage().clear());

  it("sem exclusão não há recado", () => {
    markSignedOut(storage());

    expect(wasSignedOut(storage())).toBe(true);
    expect(removedAccount(storage())).toBeNull();
  });

  it.each([true, false])("guarda se o login foi apagado (%s) até a pessoa entrar de novo", (loginDeleted) => {
    markAccountRemoved(storage(), loginDeleted);
    expect(removedAccount(storage())).toEqual({ loginDeleted });

    clearSignedOut(storage());
    expect(removedAccount(storage())).toBeNull();
  });

  it("navegador sem armazenamento não quebra a exclusão", () => {
    expect(() => markAccountRemoved(brokenStorage, true)).not.toThrow();
    expect(removedAccount(brokenStorage)).toBeNull();
  });
});
