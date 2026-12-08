import { apiError, meFixture } from "../test/fixtures";
import { resolveSession } from "./bootstrap";

const me = meFixture();

describe("resolveSession", () => {
  it("sem tokens, está deslogado e nem chama o servidor", async () => {
    const fetchMe = vi.fn();
    await expect(resolveSession({ hasSession: async () => false, fetchMe })).resolves.toEqual({ status: "signedOut" });
    expect(fetchMe).not.toHaveBeenCalled();
  });

  it("com tokens, devolve quem é a pessoa", async () => {
    await expect(resolveSession({ hasSession: async () => true, fetchMe: async () => me })).resolves.toEqual({ status: "signedIn", me });
  });

  it("conta desativada tem tela própria", async () => {
    const fetchMe = async () => {
      throw apiError(401, { error: { code: "ACCOUNT_DISABLED", message: "x" }, code: "ACCOUNT_DISABLED" });
    };
    await expect(resolveSession({ hasSession: async () => true, fetchMe })).resolves.toEqual({ status: "disabled" });
  });

  it("401 que sobrou é sessão perdida", async () => {
    const fetchMe = async () => {
      throw apiError(401, { error: { code: "UNAUTHENTICATED", message: "x" } });
    };
    await expect(resolveSession({ hasSession: async () => true, fetchMe })).resolves.toEqual({ status: "signedOut" });
  });

  it("Maaxis fora do ar, erro de rede e falha ao ler os tokens viram 'indisponível'", async () => {
    const down = async () => {
      throw apiError(503, { error: { code: "MAAXIS_UNAVAILABLE", message: "x" } });
    };
    await expect(resolveSession({ hasSession: async () => true, fetchMe: down })).resolves.toEqual({ status: "unavailable" });
    await expect(
      resolveSession({
        hasSession: async () => {
          throw new Error("rede");
        },
        fetchMe: async () => me,
      }),
    ).resolves.toEqual({ status: "unavailable" });
    await expect(
      resolveSession({
        hasSession: async () => true,
        fetchMe: async () => {
          throw new Error("rede");
        },
      }),
    ).resolves.toEqual({ status: "unavailable" });
  });
});
