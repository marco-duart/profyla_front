import { z } from "zod";
import type { AdminJob } from "../../services/admin/jobs/dto";
import { END_BEFORE_START_MESSAGE, endsBeforeStart } from "../../utils/date-rules";
import { isRemoteModality } from "../../utils/job-options";

const required = (message: string) => z.string().trim().min(1, message);
// Sem isto as regras entre campos só rodariam depois que todos os outros estivessem certos.
const always = () => true;

export const jobSchema = z
  .object({
    title: required("Informe o título da vaga."),
    job_location: z.string().trim(),
    modality: required("Informe a modalidade."),
    regime: required("Informe o regime."),
    salary: z.string().trim(),
    work_schedule: z.string().trim(),
    start_date: z.string(),
    end_date: z.string(),
    description: required("Informe a descrição."),
    requirements: z.string().trim(),
  })
  .refine((job) => isRemoteModality(job.modality) || job.job_location.trim() !== "", {
    path: ["job_location"],
    message: "Informe o local (só é opcional para vaga remota).",
    when: always,
  })
  .refine((job) => !endsBeforeStart(job.start_date, job.end_date), {
    path: ["end_date"],
    message: END_BEFORE_START_MESSAGE,
    when: always,
  });

export type JobFormValues = z.infer<typeof jobSchema>;

/** Na ordem em que aparecem na tela (é a ordem do foco no primeiro erro). */
export const JOB_FIELDS = [
  "title",
  "job_location",
  "modality",
  "regime",
  "salary",
  "work_schedule",
  "start_date",
  "end_date",
  "description",
  "requirements",
] as const satisfies readonly (keyof JobFormValues)[];

export function toFormValues(job: AdminJob.Item | null): JobFormValues {
  return {
    title: job?.title ?? "",
    job_location: job?.job_location ?? "",
    modality: job?.modality ?? "",
    regime: job?.regime ?? "",
    salary: job?.salary ?? "",
    work_schedule: job?.work_schedule ?? "",
    start_date: job?.start_date?.slice(0, 10) ?? "",
    end_date: job?.end_date?.slice(0, 10) ?? "",
    description: job?.description ?? "",
    requirements: job?.requirements ?? "",
  };
}
