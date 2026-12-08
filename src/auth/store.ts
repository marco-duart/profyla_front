import type { Me } from "../services/me/dto";
import type { OrgProblem } from "../utils/api-error";
import { chooseCurrentOrg, readStoredOrgId, writeStoredOrgId } from "./orgs";
import type { KeyValueStorage } from "./storage";

export interface AuthState {
  status: Me.Status;
  me: Me.Response | null;
  /** Empresa em uso (a que vai no `X-Org-Id`); `null` até escolher. */
  currentOrgId: string | null;
  /** Problema reportado pela API sobre a empresa em uso. */
  orgProblem: OrgProblem | null;
  /** A API recusou a área do candidato por moderação (`ACCOUNT_BANNED`); `reason` pode vir vazio. */
  banned: { reason: string | null } | null;
}

export interface AuthStore {
  get(): AuthState;
  subscribe(listener: () => void): () => void;
  setStatus(status: Exclude<Me.Status, "signedIn">): void;
  /** Entrou (ou recarregou o `/me`): guarda a pessoa e escolhe a empresa. */
  setMe(me: Me.Response): void;
  /** A pessoa escolheu outra empresa no seletor. */
  selectOrg(orgId: string | null): void;
  setOrgProblem(problem: OrgProblem | null): void;
  setBanned(banned: { reason: string | null } | null): void;
}

/** Estado da sessão fora do React (o cliente HTTP também precisa dele). A empresa escolhida fica lembrada. */
export function createAuthStore(storage: KeyValueStorage): AuthStore {
  let state: AuthState = {
    status: "loading",
    me: null,
    currentOrgId: readStoredOrgId(storage),
    orgProblem: null,
    banned: null,
  };
  const listeners = new Set<() => void>();
  const set = (next: AuthState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  return {
    get: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setStatus(status) {
      set({ ...state, status, me: status === "signedOut" ? null : state.me, orgProblem: null, banned: null });
    },
    setMe(me) {
      const orgId = chooseCurrentOrg(me.companies, state.currentOrgId);
      // Só lembra uma escolha válida: outra conta pode ter usado este navegador.
      if (orgId !== state.currentOrgId || orgId === null) writeStoredOrgId(storage, orgId);
      set({ status: "signedIn", me, currentOrgId: orgId, orgProblem: null, banned: null });
    },
    selectOrg(orgId) {
      writeStoredOrgId(storage, orgId);
      set({ ...state, currentOrgId: orgId, orgProblem: null });
    },
    setOrgProblem(problem) {
      if (state.orgProblem === problem) return;
      set({ ...state, orgProblem: problem });
    },
    setBanned(banned) {
      set({ ...state, banned });
    },
  };
}
