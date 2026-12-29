import { z } from "zod";
import type { AdminExam } from "../../services/admin/exams/dto";
import { requiredText } from "../../utils/form-rules";

const DEFAULT_TYPE = "multiple_choice";

export const questionSchema = z.object({
  text: requiredText("Informe a pergunta."),
  question_type: requiredText("Informe o tipo."),
  // Duas alternativas é regra da tela: a questão precisa de escolha.
  alt1: requiredText("Informe a alternativa A."),
  alt2: requiredText("Informe a alternativa B."),
  alt3: z.string(),
  alt4: z.string(),
  correctIndex: z.string(),
});

export type QuestionValues = z.infer<typeof questionSchema>;

/** Na ordem em que aparecem na tela. */
export const QUESTION_FIELDS = [
  "text",
  "question_type",
  "alt1",
  "alt2",
  "alt3",
  "alt4",
  "correctIndex",
] as const satisfies readonly (keyof QuestionValues)[];

export function toQuestionValues(question: AdminExam.Question | null): QuestionValues {
  const alternatives = question?.alternatives ?? [];
  const correctIndex = alternatives.findIndex((alternative) => alternative.correct);
  return {
    text: question?.text ?? "",
    question_type: question?.question_type ?? DEFAULT_TYPE,
    alt1: alternatives[0]?.text ?? "",
    alt2: alternatives[1]?.text ?? "",
    alt3: alternatives[2]?.text ?? "",
    alt4: alternatives[3]?.text ?? "",
    correctIndex: String(Math.max(correctIndex, 0)),
  };
}

export function toQuestionParams(values: QuestionValues): AdminExam.CreateQuestionParams {
  const alternatives = [values.alt1, values.alt2, values.alt3, values.alt4]
    .map((text, index) => ({ text, correct: index === Number(values.correctIndex) }))
    .filter((item) => item.text.trim().length > 0);
  return { text: values.text, question_type: values.question_type, alternatives_attributes: alternatives };
}
