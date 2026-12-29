/** DISC aprofundado visto pelo candidato: o resultado nunca chega aqui, só convites e datas. */
export namespace InDepthDisc {
  export type Invite = {
    id: number;
    company_name: string;
    job_title: string | null;
    requested_at: string;
    expires_at: string;
  };

  export type Receipt = { id: number; company_name: string; completed_at: string };

  export type Overview = { pending: Invite[]; history: Receipt[] };

  export type StepKey = "natural" | "adapted";

  export type Step = { key: StepKey; title: string; instruction: string; prefix: string };

  export type Trait = { id: string; label: string };

  export type Questions = {
    version: string;
    min_selections: number;
    /** Orientação, não exigência: com mais marcas a leitura fica mais fiel. */
    recommended_selections: number;
    steps: Step[];
    traits: Trait[];
  };

  export type GrammaticalGender = "feminine" | "masculine";

  export type SubmitParams = {
    natural: string[];
    adapted: string[];
    duration_seconds: number;
    grammatical_gender: GrammaticalGender;
    share_consent: true;
  };
}
