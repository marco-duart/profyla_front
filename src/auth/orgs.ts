import type { Me } from "../services/me/dto";
import type { KeyValueStorage } from "./storage";

const KEY = "profyla:currentOrgId";

export function readStoredOrgId(storage: KeyValueStorage): string | null {
  try {
    return storage.getItem(KEY);
  } catch {
    return null;
  }
}

export function writeStoredOrgId(storage: KeyValueStorage, orgId: string | null): void {
  try {
    if (orgId) storage.setItem(KEY, orgId);
    else storage.removeItem(KEY);
  } catch {
    // Navegador sem armazenamento: a escolha vale só até recarregar.
  }
}

/**
 * Escolhe a empresa em uso: a lembrada (se a pessoa ainda atua nela), senão a única que existe.
 * Com mais de uma e nenhuma lembrada, `null`: a pessoa precisa escolher no seletor.
 */
export function chooseCurrentOrg(companies: Me.Company[], storedId: string | null): string | null {
  if (storedId && companies.some((company) => company.coreOrgId === storedId)) return storedId;
  if (companies.length === 1) return companies[0].coreOrgId;
  return null;
}

export function findCompany(me: Me.Response | null, orgId: string | null): Me.Company | null {
  if (!me || !orgId) return null;
  return me.companies.find((company) => company.coreOrgId === orgId) ?? null;
}

export function findPending(me: Me.Response | null, orgId: string | null): Me.PendingActivation | null {
  if (!me || !orgId) return null;
  return me.pendingActivation.find((pending) => pending.coreOrgId === orgId) ?? null;
}
