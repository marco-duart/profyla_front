import { createCallbackRunner } from "./callback";

describe("createCallbackRunner", () => {
  it("troca o código, carrega a sessão e só então devolve o destino", async () => {
    const calls: string[] = [];
    const run = createCallbackRunner({
      completeLogin: async () => {
        calls.push("code");
        return "/vagas/10";
      },
      startSession: async () => {
        calls.push("session");
      },
    });

    await expect(run()).resolves.toBe("/vagas/10");
    expect(calls).toEqual(["code", "session"]);
  });

  it("o modo estrito do React chama duas vezes: o código é trocado uma vez só", async () => {
    const completeLogin = vi.fn(async () => "/staff/home");
    const startSession = vi.fn(async () => {});
    const run = createCallbackRunner({ completeLogin, startSession });

    const [first, second] = await Promise.all([run(), run()]);

    expect(first).toBe("/staff/home");
    expect(second).toBe("/staff/home");
    expect(completeLogin).toHaveBeenCalledTimes(1);
    expect(startSession).toHaveBeenCalledTimes(1);
  });

  it("não carrega a sessão se a troca do código falhar", async () => {
    const startSession = vi.fn(async () => {});
    const run = createCallbackRunner({
      completeLogin: async () => {
        throw new Error("código inválido");
      },
      startSession,
    });

    await expect(run()).rejects.toThrow("código inválido");
    expect(startSession).not.toHaveBeenCalled();
  });
});
