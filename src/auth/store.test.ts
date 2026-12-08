import { companyFixture, meFixture } from "../test/fixtures";
import { chooseCurrentOrg, findCompany, findPending, readStoredOrgId } from "./orgs";
import { clearSignedOut, markSignedOut, wasSignedOut } from "./signed-out-flag";
import type { KeyValueStorage } from "./storage";
import { createAuthStore } from "./store";

function memory(initial: Record<string, string> = {}): KeyValueStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

const orgA = companyFixture({ coreOrgId: "org-a", name: "A" });
const orgB = companyFixture({ id: 11, coreOrgId: "org-b", name: "B" });

describe("empresa em uso", () => {
  it("chooseCurrentOrg: lembrada, única ou nenhuma", () => {
    expect(chooseCurrentOrg([orgA, orgB], "org-b")).toBe("org-b");
    expect(chooseCurrentOrg([orgA], null)).toBe("org-a");
    expect(chooseCurrentOrg([orgA, orgB], null)).toBeNull();
    expect(chooseCurrentOrg([orgA, orgB], "de-outra-conta")).toBeNull();
    expect(chooseCurrentOrg([], "org-a")).toBeNull();
  });

  it("findCompany e findPending", () => {
    const me = meFixture({ companies: [orgA], pendingActivation: [{ coreOrgId: "p", name: "P", whatsapp: null, logoUrl: null }] });
    expect(findCompany(me, "org-a")?.name).toBe("A");
    expect(findCompany(me, "x")).toBeNull();
    expect(findCompany(null, "org-a")).toBeNull();
    expect(findPending(me, "p")?.name).toBe("P");
  });
});

describe("createAuthStore", () => {
  it("começa carregando, com a empresa lembrada do navegador", () => {
    const store = createAuthStore(memory({ "profyla:currentOrgId": "org-b" }));
    expect(store.get().status).toBe("loading");
    expect(store.get().currentOrgId).toBe("org-b");
    expect(readStoredOrgId(memory())).toBeNull();
  });

  it("setMe escolhe a empresa e esquece a lembrada que não é da conta", () => {
    const storage = memory({ "profyla:currentOrgId": "de-outra-conta" });
    const store = createAuthStore(storage);

    store.setMe(meFixture({ companies: [orgA, orgB] }));

    expect(store.get().status).toBe("signedIn");
    expect(store.get().currentOrgId).toBeNull();
    expect(readStoredOrgId(storage)).toBeNull();
  });

  it("selectOrg guarda a escolha e limpa o problema da empresa anterior", () => {
    const storage = memory();
    const store = createAuthStore(storage);
    store.setMe(meFixture({ companies: [orgA, orgB] }));
    store.setOrgProblem("suspended");

    store.selectOrg("org-b");

    expect(store.get().currentOrgId).toBe("org-b");
    expect(store.get().orgProblem).toBeNull();
    expect(readStoredOrgId(storage)).toBe("org-b");
  });

  it("avisa quem assina, e deslogar tira a pessoa do estado", () => {
    const store = createAuthStore(memory());
    const listener = vi.fn();
    const off = store.subscribe(listener);

    store.setMe(meFixture({ companies: [orgA] }));
    store.setBanned({ reason: "spam" });
    expect(store.get().banned).toEqual({ reason: "spam" });
    store.setStatus("signedOut");

    expect(store.get().me).toBeNull();
    expect(store.get().banned).toBeNull();
    expect(listener).toHaveBeenCalledTimes(3);
    off();
    store.setStatus("loading");
    expect(listener).toHaveBeenCalledTimes(3);
  });
});

describe("aviso de 'Você saiu'", () => {
  it("atravessa o logout e some quando é limpo", () => {
    const storage = memory();
    expect(wasSignedOut(storage)).toBe(false);
    markSignedOut(storage);
    expect(wasSignedOut(storage)).toBe(true);
    clearSignedOut(storage);
    expect(wasSignedOut(storage)).toBe(false);
  });
});
