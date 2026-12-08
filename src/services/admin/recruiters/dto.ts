export namespace AdminRecruiter {
  export type Item = {
    id: number;
    recruiter_id: number;
    name: string;
    email: string;
    position: string | null;
    active?: boolean;
    photo_url?: string | null;
    created_at?: string;
    updated_at?: string;
  };
}
