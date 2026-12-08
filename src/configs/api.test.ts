import { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { authStore } from "../auth/instance";
import { maaxisAuth } from "../auth/maaxis";
import { apiError, companyFixture, meFixture } from "../test/fixtures";
import api from "./api";

type Handler = { fulfilled?: (v: unknown) => unknown; rejected?: (e: unknown) => unknown };
const requestHandler = () => (api.interceptors.request as unknown as { handlers: Handler[] }).handlers.filter(Boolean)[0];
const responseHandler = () => (api.interceptors.response as unknown as { handlers: Handler[] }).handlers.filter(Boolean)[0];

async function prepare(url: string): Promise<InternalAxiosRequestConfig> {
  const config = { url, headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
  return (await requestHandler().fulfilled!(config)) as InternalAxiosRequestConfig;
}

function at(pathname: string) {
  Object.defineProperty(window, "location", { value: { pathname }, configurable: true });
}

describe("cliente da API", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    at("/staff/home");
    vi.spyOn(maaxisAuth, "accessToken").mockResolvedValue("tok-1");
    authStore.setMe(meFixture({ companies: [companyFixture({ coreOrgId: "org-1" })] }));
  });

  describe("pedidos", () => {
    it("a área da empresa leva Authorization: Bearer e X-Org-Id", async () => {
      const config = await prepare("/api/company/team");
      expect(config.headers.get("Authorization")).toBe("Bearer tok-1");
      expect(config.headers.get("X-Org-Id")).toBe("org-1");
    });

    it("candidato e plataforma levam só o Bearer", async () => {
      for (const url of ["/api/candidates/applications", "/api/platform/users", "/api/me"]) {
        const config = await prepare(url);
        expect(config.headers.get("Authorization")).toBe("Bearer tok-1");
        expect(config.headers.get("X-Org-Id")).toBeFalsy();
      }
    });

    it("rotas públicas não levam nada", async () => {
      const config = await prepare("/api/job_postings");
      expect(config.headers.get("Authorization")).toBeFalsy();
      expect(config.headers.get("X-Org-Id")).toBeFalsy();
      expect(maaxisAuth.accessToken).not.toHaveBeenCalled();
    });

    it("sem empresa escolhida não inventa X-Org-Id", async () => {
      authStore.selectOrg(null);
      const config = await prepare("/api/company/jobs");
      expect(config.headers.get("X-Org-Id")).toBeFalsy();
    });

    it("não manda o X-Org-Id de uma empresa na hora de cadastrar outra", async () => {
      const config = await prepare("/api/company/organizations");
      expect(config.headers.get("X-Org-Id")).toBeFalsy();
    });
  });

  describe("respostas", () => {
    it("empresa suspensa vira um problema da empresa em uso", async () => {
      const error = { ...apiError(423, { error: { code: "ORG_SUSPENDED", message: "x" } }), config: { url: "/api/company/jobs", headers: new AxiosHeaders() } };
      await expect(responseHandler().rejected!(error)).rejects.toBe(error);
      expect(authStore.get().orgProblem).toBe("suspended");
    });

    it("o mesmo erro em rota que não é da empresa não troca a tela", async () => {
      authStore.selectOrg("org-1");
      const error = { ...apiError(423, { error: { code: "ORG_SUSPENDED", message: "x" } }), config: { url: "/api/candidates/profile", headers: new AxiosHeaders() } };
      await expect(responseHandler().rejected!(error)).rejects.toBe(error);
      expect(authStore.get().orgProblem).toBeNull();
    });

    it("conta bloqueada guarda o motivo", async () => {
      const error = { ...apiError(403, { code: "ACCOUNT_BANNED", reason: "Perfil falso" }), config: { url: "/api/candidates/profile", headers: new AxiosHeaders() } };
      await expect(responseHandler().rejected!(error)).rejects.toBe(error);
      expect(authStore.get().banned).toEqual({ reason: "Perfil falso" });
    });

    it("401 de rota protegida renova o acesso e repete a chamada uma vez", async () => {
      vi.spyOn(maaxisAuth, "renewAccessToken").mockResolvedValue("tok-2");
      const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({ data: "ok", status: 200, statusText: "OK", headers: {}, config }));
      const error = {
        ...apiError(401, { error: { code: "UNAUTHENTICATED", message: "x" } }),
        config: { url: "/api/candidates/profile", headers: new AxiosHeaders(), adapter },
      };

      const response = (await responseHandler().rejected!(error)) as { data: string };

      expect(response.data).toBe("ok");
      expect(adapter).toHaveBeenCalledTimes(1);
      expect(adapter.mock.calls[0][0].headers.get("Authorization")).toBe("Bearer tok-2");
    });

    it("401 sem como renovar leva a pessoa para entrar de novo", async () => {
      vi.spyOn(maaxisAuth, "renewAccessToken").mockResolvedValue(null);
      const clear = vi.spyOn(maaxisAuth, "clearLocalSession").mockResolvedValue();
      const login = vi.spyOn(maaxisAuth, "login").mockResolvedValue();
      const error = { ...apiError(401, { error: { code: "UNAUTHENTICATED", message: "x" } }), config: { url: "/api/me", headers: new AxiosHeaders() } };

      await expect(responseHandler().rejected!(error)).rejects.toBe(error);
      await vi.waitFor(() => expect(login).toHaveBeenCalled());

      expect(clear).toHaveBeenCalled();
      expect(authStore.get().status).toBe("signedOut");
    });

    it("conta desativada não tenta renovar", async () => {
      const renew = vi.spyOn(maaxisAuth, "renewAccessToken").mockResolvedValue("tok-2");
      const error = { ...apiError(401, { error: { code: "ACCOUNT_DISABLED", message: "x" } }), config: { url: "/api/me", headers: new AxiosHeaders() } };

      await expect(responseHandler().rejected!(error)).rejects.toBe(error);

      expect(renew).not.toHaveBeenCalled();
      expect(authStore.get().status).toBe("disabled");
    });

    it("401 em rota pública nunca manda a pessoa para o login", async () => {
      const renew = vi.spyOn(maaxisAuth, "renewAccessToken");
      const error = { ...apiError(401, { error: { code: "UNAUTHENTICATED", message: "x" } }), config: { url: "/api/job_postings", headers: new AxiosHeaders() } };

      await expect(responseHandler().rejected!(error)).rejects.toBe(error);

      expect(renew).not.toHaveBeenCalled();
    });
  });
});
