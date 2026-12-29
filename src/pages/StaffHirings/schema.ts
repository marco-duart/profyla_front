import { format } from "date-fns";
import { z } from "zod";
import type { AdminHiring } from "../../services/admin/hirings/dto";
import { END_BEFORE_START_MESSAGE, endsBeforeStart } from "../../utils/date-rules";

const DEFAULT_STATUS = "open";

export const hiringSchema = z
  .object({
    job_id: z.string().min(1, "Escolha a vaga."),
    status: z.string().min(1, "Escolha o status."),
    start_date: z.string(),
    end_date: z.string(),
    dynamic_form_id: z.string(),
    dynamic_exam_id: z.string(),
  })
  // Sem início, o servidor usa hoje.
  .refine((process) => !endsBeforeStart(process.start_date || format(new Date(), "yyyy-MM-dd"), process.end_date), {
    path: ["end_date"],
    message: END_BEFORE_START_MESSAGE,
    when: () => true,
  });

export type HiringFormValues = z.infer<typeof hiringSchema>;

/** Na ordem em que aparecem na tela (é a ordem do foco no primeiro erro). */
export const HIRING_FIELDS = [
  "job_id",
  "status",
  "start_date",
  "end_date",
  "dynamic_form_id",
  "dynamic_exam_id",
] as const satisfies readonly (keyof HiringFormValues)[];

export function toFormValues(process: AdminHiring.Item | null): HiringFormValues {
  return {
    job_id: process ? String(process.job_posting_id) : "",
    status: process?.status ?? DEFAULT_STATUS,
    start_date: process?.start_date?.slice(0, 10) ?? "",
    end_date: process?.end_date?.slice(0, 10) ?? "",
    dynamic_form_id: "",
    dynamic_exam_id: "",
  };
}
