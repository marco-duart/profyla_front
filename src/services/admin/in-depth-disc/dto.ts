import type { DiscFactor } from "../../../utils/disc";

/** DISC aprofundado visto pela empresa que pediu o teste. */
export namespace AdminInDepthDisc {
  export type Level = { label: string; step: number };

  export type Pending = {
    id: number;
    requested_at: string;
    expires_at: string;
    requested_by_name: string;
    job_title: string | null;
  };

  export type Summary = {
    id: number;
    completed_at: string;
    profile: { code: string; name: string };
    levels: Record<DiscFactor, Level>;
    consistency: "ok" | "attention";
  };

  export type Overview = { enabled: boolean; pending: Pending | null; assessments: Summary[] };

  export type Factor = {
    key: DiscFactor;
    name: string;
    summary: string;
    level_label: string;
    step: number;
    text: string;
  };

  export type Block = { paragraphs: string[]; items: string[] };

  export type Section = Block & {
    key: string;
    title: string;
    subsections: (Block & { title: string })[];
  };

  export type Report = Summary & {
    candidate_name: string;
    assessment_version: string;
    content_version: string;
    disclaimer: string;
    factors: Factor[];
    moment: { key: string; title: string; level_label: string; text: string }[];
    decision_style: { label: string; text: string };
    consistency_notes: string[];
    consistency_flags: string[];
    sections: Section[];
  };
}
