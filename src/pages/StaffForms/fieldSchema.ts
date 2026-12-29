import { z } from "zod";
import type { AdminForm } from "../../services/admin/forms/dto";
import { requiredText } from "../../utils/form-rules";

export const RESPONSE_TYPES = ["text", "string", "number", "boolean", "date"] as const satisfies readonly AdminForm.Field["response_type"][];

export const fieldSchema = z.object({
  question: requiredText("Informe a pergunta."),
  response_type: z.enum(RESPONSE_TYPES, "Escolha o tipo de resposta."),
});

export type FieldValues = z.infer<typeof fieldSchema>;

/** Na ordem em que aparecem na tela. */
export const FIELD_FIELDS = ["question", "response_type"] as const satisfies readonly (keyof FieldValues)[];

export const toFieldValues = (field: AdminForm.Field | null): FieldValues => ({
  question: field?.question ?? "",
  response_type: field?.response_type ?? "text",
});
