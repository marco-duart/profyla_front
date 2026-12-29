import { z } from "zod";
import { requiredText } from "../../utils/form-rules";

/** Dados de um modelo (prova ou formulário): a API exige os três. */
export const templateSchema = z.object({
  title: requiredText("Informe o título."),
  department: requiredText("Informe o departamento."),
  description: requiredText("Informe a descrição."),
});

export type TemplateValues = z.infer<typeof templateSchema>;

/** Na ordem em que aparecem na tela. */
export const TEMPLATE_FIELDS = ["title", "department", "description"] as const satisfies readonly (keyof TemplateValues)[];

export const toTemplateValues = (item: TemplateValues | null): TemplateValues => ({
  title: item?.title ?? "",
  department: item?.department ?? "",
  description: item?.description ?? "",
});
