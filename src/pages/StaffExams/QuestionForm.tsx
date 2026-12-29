import { useApiForm } from "../../hooks/useApiForm";
import type { AdminExam } from "../../services/admin/exams/dto";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { Actions, Button, Form, Grid, Input, Select, Textarea } from "../StaffKit/styles";
import { QUESTION_FIELDS, questionSchema, toQuestionParams, toQuestionValues } from "./questionSchema";

type Props = {
  /** `null` = questão nova. Quem usa troca a `key` para editar outra ou limpar. */
  question: AdminExam.Question | null;
  onSave: (params: AdminExam.CreateQuestionParams) => Promise<void>;
  onCancel: () => void;
};

const ALTERNATIVES = [
  { name: "alt1", letter: "A", required: true },
  { name: "alt2", letter: "B", required: true },
  { name: "alt3", letter: "C", required: false },
  { name: "alt4", letter: "D", required: false },
] as const;

export function QuestionForm({ question, onSave, onCancel }: Props) {
  const { form, submit } = useApiForm({
    schema: questionSchema,
    defaultValues: toQuestionValues(question),
    fields: QUESTION_FIELDS,
    errorMessage: "Erro ao salvar questão.",
  });
  const { register, formState: { errors, isSubmitting } } = form;

  return (
    <Form noValidate onSubmit={submit((values) => onSave(toQuestionParams(values)))}>
      <RequiredNote />
      <Grid>
        <FormField label="Pergunta" required error={errors.text?.message}>
          {(field) => <Textarea {...field} {...register("text")} />}
        </FormField>
        <FormField label="Tipo" required error={errors.question_type?.message}>
          {(field) => <Input {...field} {...register("question_type")} />}
        </FormField>
        {ALTERNATIVES.map(({ name, letter, required }) => (
          <FormField key={name} label={`Alternativa ${letter}`} required={required} error={errors[name]?.message}>
            {(field) => <Input {...field} {...register(name)} />}
          </FormField>
        ))}
        <FormField label="Indice da correta" error={errors.correctIndex?.message}>
          {(field) => (
            <Select {...field} {...register("correctIndex")}>
              {ALTERNATIVES.map(({ letter }, index) => <option key={letter} value={String(index)}>{letter}</option>)}
            </Select>
          )}
        </FormField>
      </Grid>

      <Actions>
        <Button tone="brand" type="submit" disabled={isSubmitting}>
          {question ? "Salvar edição" : "Adicionar questão"}
        </Button>
        {question ? <Button type="button" tone="ghost" onClick={onCancel}>Cancelar edição</Button> : null}
      </Actions>
    </Form>
  );
}
