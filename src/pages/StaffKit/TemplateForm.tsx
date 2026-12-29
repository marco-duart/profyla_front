import { useApiForm } from "../../hooks/useApiForm";
import { FormField, RequiredNote } from "./FormField";
import { Actions, Button, Form, Grid, Input, Textarea } from "./styles";
import { TEMPLATE_FIELDS, templateSchema, toTemplateValues, type TemplateValues } from "./templateSchema";

type Props = {
  /** `null` = modelo novo. Quem usa troca a `key` para editar outro ou limpar. */
  item: TemplateValues | null;
  submitLabel: string;
  errorMessage: string;
  onSave: (values: TemplateValues) => Promise<void>;
  onClear: () => void;
};

export function TemplateForm({ item, submitLabel, errorMessage, onSave, onClear }: Props) {
  const { form, submit } = useApiForm({
    schema: templateSchema,
    defaultValues: toTemplateValues(item),
    fields: TEMPLATE_FIELDS,
    errorMessage,
  });
  const { register, formState: { errors, isSubmitting } } = form;

  return (
    <Form noValidate onSubmit={submit(onSave)}>
      <RequiredNote />
      <Grid>
        <FormField label="Título" required error={errors.title?.message}>
          {(field) => <Input {...field} {...register("title")} />}
        </FormField>
        <FormField label="Departamento" required error={errors.department?.message}>
          {(field) => <Input {...field} {...register("department")} />}
        </FormField>
      </Grid>
      <FormField label="Descrição" required error={errors.description?.message}>
        {(field) => <Textarea {...field} {...register("description")} />}
      </FormField>
      <Actions>
        <Button tone="brand" type="submit" disabled={isSubmitting}>{submitLabel}</Button>
        <Button type="button" tone="ghost" onClick={onClear}>Limpar</Button>
      </Actions>
    </Form>
  );
}
