export namespace AdminExam {
  export type Alternative = {
    id: number;
    text: string;
    correct: boolean;
  };

  export type Question = {
    id: number;
    text: string;
    question_type: string;
    alternatives: Alternative[];
  };

  export type Item = {
    id: number;
    title: string;
    description: string;
    department: string;
    // Modelo da plataforma (company_id nulo): a empresa só lê e duplica.
    global?: boolean;
    company_id?: number | null;
    theme_url?: string;
    questions?: Question[];
    questions_count?: number;
    created_at?: string;
    updated_at?: string;
  };

  export type UpsertParams = {
    title: string;
    description: string;
    department: string;
  };

  export type CreateQuestionParams = {
    text: string;
    question_type: string;
    alternatives_attributes: Array<{ text: string; correct: boolean }>;
  };
}
