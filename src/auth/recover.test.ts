import { recoverFromUnauthorized } from "./recover";

function deps(renewed: string | null) {
  return { renew: vi.fn(async () => renewed), onSessionLost: vi.fn(), onAccountDisabled: vi.fn() };
}

describe("recoverFromUnauthorized", () => {
  it("renova o acesso e devolve o novo token para repetir a chamada", async () => {
    const d = deps("novo");
    await expect(recoverFromUnauthorized("UNAUTHENTICATED", d)).resolves.toBe("novo");
    expect(d.onSessionLost).not.toHaveBeenCalled();
  });

  it("sem como renovar, a sessão está perdida", async () => {
    const d = deps(null);
    await expect(recoverFromUnauthorized("UNAUTHENTICATED", d)).resolves.toBeNull();
    expect(d.onSessionLost).toHaveBeenCalledTimes(1);
  });

  it("conta desativada não adianta renovar", async () => {
    const d = deps("novo");
    await expect(recoverFromUnauthorized("ACCOUNT_DISABLED", d)).resolves.toBeNull();
    expect(d.renew).not.toHaveBeenCalled();
    expect(d.onAccountDisabled).toHaveBeenCalledTimes(1);
  });
});
