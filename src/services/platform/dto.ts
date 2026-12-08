// Área da plataforma (`/api/platform/*`): só a equipe Maaxis (`platformAdmin`).
export namespace Platform {
  export type User = {
    id: number;
    core_user_id: string;
    name: string;
    email: string;
    banned: boolean;
    ban_reason: string | null;
    status: string;
    is_recruiter: boolean;
    has_candidate: boolean;
  };

  export type Metrics = {
    companies: { total: number; serving: number };
    users: { total: number; banned: number };
    candidates: number;
    recruiters: number;
    job_postings: number;
    hiring_processes: { total: number; open: number };
    applications: number;
  };

  export type CatalogEntry = { id: number; title: string };
  export type CatalogKind = "skills" | "knowledges" | "profiles";
}
