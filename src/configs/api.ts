import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { authStore } from "../auth/instance";
import { maaxisAuth } from "../auth/maaxis";
import { recoverFromUnauthorized } from "../auth/recover";
import { requestPolicy } from "../auth/request-policy";
import { getApiErrorCode, getApiErrorStatus, orgProblemFromError, parseAccountBanned } from "../utils/api-error";
import { env } from "./env";

const api = axios.create({
  baseURL: env.BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Só as rotas que pedem login levam `Authorization: Bearer <token do Maaxis>`; as da área da empresa levam também
// `X-Org-Id` (a empresa em uso). Vagas públicas e textos legais nunca levam nada.
api.interceptors.request.use(async (config) => {
  const policy = requestPolicy(config.url, window.location.pathname);
  if (policy.auth && !config.headers.get("Authorization")) {
    const token = await maaxisAuth.accessToken();
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
  }
  if (policy.org && !config.headers.get("X-Org-Id")) {
    const orgId = authStore.get().currentOrgId;
    if (orgId) config.headers.set("X-Org-Id", orgId);
  }
  return config;
});

/** Sessão sem volta: esquece o login deste navegador e leva a pessoa para a entrada Maaxis. */
function sessionLost() {
  authStore.setStatus("signedOut");
  void maaxisAuth
    .clearLocalSession()
    .then(() => maaxisAuth.login())
    .catch(() => undefined);
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const policy = requestPolicy(original?.url, window.location.pathname);

    // 401: renova o acesso uma vez e repete a chamada; se não houver como, volta para o login.
    if (getApiErrorStatus(error) === 401 && policy.auth && original && !original._retry) {
      original._retry = true;
      const token = await recoverFromUnauthorized(getApiErrorCode(error), {
        renew: () => maaxisAuth.renewAccessToken(),
        onSessionLost: sessionLost,
        onAccountDisabled: () => authStore.setStatus("disabled"),
      });
      if (token) {
        original.headers.set("Authorization", `Bearer ${token}`);
        return api(original);
      }
    }

    // Empresa suspensa, Profyla desativado, sem vínculo ou sem escolha: a área da empresa troca de tela.
    if (policy.org) {
      const problem = orgProblemFromError(error);
      if (problem) authStore.setOrgProblem(problem);
    }

    // Conta banida pela moderação do Profyla: a área do candidato mostra o aviso com o motivo.
    const banned = parseAccountBanned(error);
    if (banned) authStore.setBanned(banned);

    return Promise.reject(error);
  },
);

export default api;
