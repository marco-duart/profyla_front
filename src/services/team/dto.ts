export namespace Team {
  export type Role = "admin" | "recruiter";

  export type Member = {
    id: number;
    core_user_id: string;
    name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    role: Role;
    org_role: string;
    support: boolean;
    expires_at: string | null;
    position: string | null;
    recruiter_id: number | null;
    active: boolean;
    self: boolean;
  };

  export type Invitation = {
    id: string;
    email?: string;
    phone?: string;
    role: Role;
    status: string;
    expires_at?: string;
    created_at?: string;
    invite_url?: string;
  };

  export type InviteParams = {
    email?: string;
    phone?: string;
    role: Role;
  };

  export type InviteResult = {
    id: string;
    status: string;
    role: Role;
    expires_at?: string;
    invite_url?: string;
  };

  export type UpdateParams = {
    position?: string;
    role?: Role;
  };
}
