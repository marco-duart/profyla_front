import { z } from "zod";
import type { AdminInterview } from "../../services/admin/interviews/dto";
import { requiredText } from "../../utils/form-rules";

export const STAGE_MESSAGE = "Escolha a etapa.";

export const interviewSchema = z.object({
  application_status_id: z.string(),
  hiring_process_stage_id: z.string().min(1, STAGE_MESSAGE),
  date_time: z.string().min(1, "Informe a data e o horário."),
  interview_type: requiredText("Informe o tipo."),
  interviewer: requiredText("Informe o entrevistador."),
  interview_method: requiredText("Informe o método."),
  resume: z.string(),
});

export type InterviewValues = z.infer<typeof interviewSchema>;

/** Na ordem em que aparecem na tela. */
export const INTERVIEW_FIELDS = [
  "application_status_id",
  "hiring_process_stage_id",
  "date_time",
  "interview_type",
  "interviewer",
  "interview_method",
  "resume",
] as const satisfies readonly (keyof InterviewValues)[];

const DATE_TIME_INPUT_LENGTH = 16;

export function toInterviewValues(item: AdminInterview.Item | null): InterviewValues {
  return {
    application_status_id: String(item?.application_status_id ?? ""),
    hiring_process_stage_id: item ? String(item.stage_id) : "",
    date_time: item?.date_time?.slice(0, DATE_TIME_INPUT_LENGTH) ?? "",
    interview_type: item?.interview_type ?? "online",
    interviewer: item?.interviewer ?? "RH",
    interview_method: item?.interview_method ?? "solo",
    resume: item?.resume ?? "",
  };
}

export function toInterviewParams(values: InterviewValues): AdminInterview.UpsertParams {
  return {
    ...values,
    application_status_id: values.application_status_id ? Number(values.application_status_id) : undefined,
    hiring_process_stage_id: Number(values.hiring_process_stage_id),
    resume: values.resume || undefined,
  };
}
