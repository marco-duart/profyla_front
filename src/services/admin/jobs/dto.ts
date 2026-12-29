export namespace AdminJob {
  export type Item = {
    id: number;
    title: string;
    description?: string | null;
    requirements?: string | null;
    job_location?: string | null;
    regime?: string | null;
    modality?: string | null;
    salary?: string | null;
    work_schedule?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    image_url?: string;
    skills?: JobRequirement[];
    knowledges?: JobRequirement[];
    created_at?: string;
    updated_at?: string;
  };

  export type JobRequirement = { id: number; title: string; required: boolean };

  export type UpsertParams = {
    title: string;
    description: string;
    requirements: string;
    job_location: string;
    regime: string;
    modality: string;
    salary: string;
    work_schedule: string;
    start_date: string;
    end_date: string;
    skill_ids?: number[];
    required_skill_ids?: number[];
    knowledge_ids?: number[];
    required_knowledge_ids?: number[];
  };
}
