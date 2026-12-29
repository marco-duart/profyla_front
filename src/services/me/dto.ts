// `GET /api/me`: o único payload do servidor em camelCase (os recursos da empresa continuam em snake_case).
export namespace Me {
  export type User = {
    id: number;
    coreUserId: string;
    name: string;
    email: string;
    phone: string | null;
    avatarUrl: string | null;
    cpf: string | null;
    banned: boolean;
  };

  export type CompanyRole = "admin" | "recruiter";

  export type Plan = {
    planKey: string | null;
    effectivePlan: string | null;
    validUntil: string | null;
    // Chave do direito (ex.: "profyla.export") -> booleano ou limite numérico (-1 = sem limite).
    features: Record<string, unknown>;
  };

  export type Company = {
    id: number;
    coreOrgId: string;
    name: string;
    logoUrl: string | null;
    orgStatus: string;
    role: CompanyRole;
    support: boolean;
    plan: Plan | null;
  };

  export type PendingActivation = {
    coreOrgId: string;
    name: string;
    whatsapp: string | null;
    logoUrl: string | null;
  };

  export type Response = {
    user: User;
    candidate: { exists: boolean };
    companies: Company[];
    pendingActivation: PendingActivation[];
    platformAdmin: boolean;
    /** Tem vínculo ativo com alguma empresa, mesmo que ela não use o Profyla. */
    hasCompany: boolean;
    portalUrl: string;
  };

  /** O que a sessão sabe sobre a pessoa. */
  export type Status = "loading" | "signedOut" | "signedIn" | "disabled" | "unavailable";
}
