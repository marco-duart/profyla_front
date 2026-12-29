import { AxiosError } from "axios";
import type { AdminInDepthDisc } from "../services/admin/in-depth-disc/dto";
import type { InDepthDisc } from "../services/assessments/in-depth-disc/dto";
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
    hasCompany: false,
    portalUrl: "https://conta.maaxis.test",
    ...overrides,
  };
}

/** Erro de API como o axios entrega: `status` e corpo JSON. */
export function apiError(status: number, data: unknown): AxiosError {
  return new AxiosError("falhou", "ERR_BAD_REQUEST", undefined, undefined, { status, data } as never);
}

export function inDepthDiscInviteFixture(overrides: Partial<InDepthDisc.Invite> = {}): InDepthDisc.Invite {
  return {
    id: 7,
    company_name: "Padaria Pão Quente",
    job_title: "Atendente",
    requested_at: "2026-12-20T10:00:00-03:00",
    expires_at: "2027-01-19T10:00:00-03:00",
    ...overrides,
  };
}

export function inDepthDiscSummaryFixture(overrides: Partial<AdminInDepthDisc.Summary> = {}): AdminInDepthDisc.Summary {
  const level = { label: "Alto", step: 5 };
  return {
    id: 3,
    completed_at: "2026-12-01T12:00:00-03:00",
    profile: { code: "DI", name: "Perfil de exemplo" },
    levels: { D: level, I: level, S: level, C: level },
    consistency: "ok",
    ...overrides,
  };
}
