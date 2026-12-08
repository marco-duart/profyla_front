import { AxiosError } from "axios";
import type { Me } from "../services/me/dto";

export function companyFixture(overrides: Partial<Me.Company> = {}): Me.Company {
  return {
    id: 10,
    coreOrgId: "org-1",
    name: "Padaria Pão Quente",
    logoUrl: null,
    orgStatus: "ACTIVE",
    role: "admin",
    support: false,
    plan: null,
    ...overrides,
  };
}

export function meFixture(overrides: Partial<Me.Response> = {}): Me.Response {
  return {
    user: {
      id: 1,
      coreUserId: "core-user-1",
      name: "Ana Souza",
      email: "ana@exemplo.com",
      phone: null,
      avatarUrl: null,
      cpf: null,
      banned: false,
    },
    candidate: { exists: false },
    companies: [],
    pendingActivation: [],
    platformAdmin: false,
    portalUrl: "https://conta.maaxis.test",
    ...overrides,
  };
}

/** Erro de API como o axios entrega: `status` e corpo JSON. */
export function apiError(status: number, data: unknown): AxiosError {
  return new AxiosError("falhou", "ERR_BAD_REQUEST", undefined, undefined, { status, data } as never);
}
