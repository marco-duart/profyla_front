import { singleFlight } from "./single-flight";

describe("singleFlight", () => {
  it("chamadas ao mesmo tempo dividem uma execução só", async () => {
    let release: (value: string) => void = () => {};
    const task = vi.fn(() => new Promise<string>((resolve) => (release = resolve)));
    const run = singleFlight(task);

    const a = run();
    const b = run();
    release("token");

    await expect(Promise.all([a, b])).resolves.toEqual(["token", "token"]);
    expect(task).toHaveBeenCalledTimes(1);
  });

  it("depois que termina, a próxima chamada executa de novo (inclusive depois de erro)", async () => {
    const task = vi.fn().mockRejectedValueOnce(new Error("falhou")).mockResolvedValueOnce("ok");
    const run = singleFlight(task);

    await expect(run()).rejects.toThrow("falhou");
    await expect(run()).resolves.toBe("ok");
    expect(task).toHaveBeenCalledTimes(2);
  });
});
