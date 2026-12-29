import { useApiForm } from "../../hooks/useApiForm";
import type { AdminForm } from "../../services/admin/forms/dto";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { Actions, Button, Form, Grid, Select, Textarea } from "../StaffKit/styles";
import { FIELD_FIELDS, fieldSchema, RESPONSE_TYPES, toFieldValues } from "./fieldSchema";

type Props = {
  /** `null` = pergunta nova. Quem usa troca a `key` para editar outra ou limpar. */
  field: AdminForm.Field | null;
  onSave: (params: AdminForm.FieldParams) => Promise<void>;
  onCancel: () => void;
};

export function FieldForm({ field, onSave, onCancel }: Props) {
  const { form, submit } = useApiForm({
    schema: fieldSchema,
    defaultValues: toFieldValues(field),
    fields: FIELD_FIELDS,
    errorMessage: "Erro ao salvar pergunta.",
  });
  const { register, formState: { errors, isSubmitting } } = form;

  return (
    <Form noValidate onSubmit={submit(onSave)}>
      <RequiredNote />
      <Grid>
        <FormField label="Pergunta" required error={errors.question?.message}>
          {(control) => <Textarea {...control} {...register("question")} />}
        </FormField>
        <FormField label="Tipo de resposta" required error={errors.response_type?.message}>
          {(control) => (
            <Select {...control} {...register("response_type")}>
              {RESPONSE_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </Select>
          )}
        </FormField>
      </Grid>
      <Actions>
        <Button tone="brand" type="submit" disabled={isSubmitting}>
          {field ? "Salvar edição" : "Adicionar pergunta"}
        </Button>
        {field ? <Button type="button" tone="ghost" onClick={onCancel}>Cancelar edição</Button> : null}
      </Actions>
    </Form>
  );
}
