// `GET/PATCH /api/company/profile`: dados da empresa na conta Maaxis (valem para todos os apps) + campos locais
// do Profyla (setor, porte e local). Snake_case, como o resto da área da empresa.
export namespace CompanyProfile {
  export type Plan = {
    plan_key: string | null;
    effective_plan: string | null;
    valid_until: string | null;
    features: Record<string, unknown>;
  };

  export type Response = {
    id: number;
    core_org_id: string;
    company_name: string;
    legal_name: string | null;
    document_type: string | null;
    document: string | null;
    whatsapp: string | null;
    contact_email: string | null;
    description: string | null;
    address: Record<string, string> | null;
    logo_url: string | null;
    sector: string | null;
    company_size: number | null;
    company_location: string | null;
    org_status: string;
    role: "admin" | "recruiter";
    plan: Plan;
    created_at?: string;
    updated_at?: string;
  };

  export type UpdateParams = Partial<{
    company_name: string;
    document: string;
    document_type: "CNPJ" | "CPF";
    whatsapp: string;
    sector: string;
    company_size: number;
    company_location: string;
  }>;
}
