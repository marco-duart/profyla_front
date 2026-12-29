import { createContext, useEffect, useMemo, useSyncExternalStore, type PropsWithChildren } from "react";
import { rolesOf, type Area } from "../auth/areas";
import { decideCompanyFlow, type CompanyFlow } from "../auth/company-flow";
import { authStore } from "../auth/instance";
import { maaxisAuth } from "../auth/maaxis";
import { findCompany } from "../auth/orgs";
import { refreshMe, retrySession, selectOrganization, startSession } from "../auth/session";
import { markSignedOut } from "../auth/signed-out-flag";
import { sessionStore } from "../auth/storage";
import { env } from "../configs/env";
import type { Me } from "../services/me/dto";
import type { OrgProblem } from "../utils/api-error";
import { clearAllProgress } from "../utils/in-depth-disc";

export type AuthContextValue = {
  status: Me.Status;
  /** Quem está logado (a conta Maaxis). */
  user: Me.User | null;
  /** O que o servidor disse sobre a pessoa no último `/api/me`. */
  me: Me.Response | null;
  /** Empresas em que a pessoa atua no Profyla. */
  companies: Me.Company[];
  /** Empresas da conta Maaxis em que ela pode ativar o Profyla. */
  pendingActivation: Me.PendingActivation[];
  /** Empresa em uso (a do `X-Org-Id`); `null` até escolher ou cadastrar. */
  currentCompany: Me.Company | null;
  /** Problema reportado pela API sobre a empresa em uso (suspensa, Profyla desativado...). */
  orgProblem: OrgProblem | null;
  /** O que a área da empresa mostra agora. */
  companyFlow: CompanyFlow | null;
  /** A conta foi banida pela moderação do Profyla (só a área do candidato fica bloqueada). */
  banned: { reason: string | null } | null;
  /** Os papéis da pessoa (candidato, empresa, plataforma). */
  roles: Area[];
  isCompanyAdmin: boolean;
  isPlatformAdmin: boolean;
  /** "Minha conta Maaxis" (vem do servidor; sem login, da configuração do site). */
  portalUrl: string;
  /** "Entrar": vai para a tela de entrada e volta para `returnTo`. */
  login(returnTo?: string): Promise<void>;
  /** "Criar conta grátis": a mesma tela, já na aba de cadastro. */
  signup(returnTo?: string): Promise<void>;
  logout(): Promise<void>;
  selectCompany(orgId: string | null): void;
  /** Recarrega a pessoa e as empresas. */
  refresh(): Promise<void>;
  retry(): Promise<void>;
};

function safe(action: () => Promise<void>): Promise<void> {
  return action().catch(() => {
    // Login não configurado ou fora do ar: a tela mostra o aviso pelo estado da sessão.
    authStore.setStatus("unavailable");
  });
}

async function logout(): Promise<void> {
  markSignedOut(sessionStore());
  clearAllProgress();
  try {
    // Encerra também a sessão no Maaxis e volta para o site.
    await maaxisAuth.logout();
  } catch {
    // Sem resposta do Maaxis: sai só deste navegador.
    await maaxisAuth.clearLocalSession().catch(() => undefined);
    authStore.setStatus("signedOut");
  }
}

const noop = async () => {};

// The context and its provider live together on purpose.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue>({
  status: "loading",
  user: null,
  me: null,
  companies: [],
  pendingActivation: [],
  currentCompany: null,
  orgProblem: null,
  companyFlow: null,
  banned: null,
  roles: [],
  isCompanyAdmin: false,
  isPlatformAdmin: false,
  portalUrl: env.MAAXIS_PORTAL_URL,
  login: noop,
  signup: noop,
  logout: noop,
  selectCompany: () => {},
  refresh: noop,
  retry: noop,
});

export function AuthProvider({ children }: PropsWithChildren) {
  const state = useSyncExternalStore(authStore.subscribe, authStore.get, authStore.get);

  useEffect(() => {
    // Na volta do login, quem carrega a sessão é a própria página de retorno (depois de trocar o código).
    if (window.location.pathname === "/auth/callback") return;
    void startSession();
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const me = state.me;
    const currentCompany = findCompany(me, state.currentOrgId);
    return {
      status: state.status,
      user: me?.user ?? null,
      me,
      companies: me?.companies ?? [],
      pendingActivation: me?.pendingActivation ?? [],
      currentCompany,
      orgProblem: state.orgProblem,
      companyFlow: me ? decideCompanyFlow({ me, storedOrgId: state.currentOrgId, problem: state.orgProblem }) : null,
      banned: me?.user.banned ? { reason: state.banned?.reason ?? null } : state.banned,
      roles: me ? rolesOf(me) : [],
      isCompanyAdmin: currentCompany?.role === "admin",
      isPlatformAdmin: me?.platformAdmin ?? false,
      portalUrl: me?.portalUrl || env.MAAXIS_PORTAL_URL,
      login: (returnTo) => safe(() => maaxisAuth.login(returnTo)),
      signup: (returnTo) => safe(() => maaxisAuth.signup(returnTo)),
      logout,
      selectCompany: selectOrganization,
      refresh: refreshMe,
      retry: retrySession,
    };
  }, [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
