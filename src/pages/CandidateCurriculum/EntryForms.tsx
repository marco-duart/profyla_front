import type { FormEventHandler } from "react";
import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import { maskedField } from "../../utils/form-rules";
import { maskCurrency } from "../../utils/masks";
import { Actions, Button, Dropzone, Grid, Input } from "../CandidateKit/styles";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import type { AcademicValues, DocumentValues, EmploymentValues, LinkValues } from "./entrySchemas";

type EntryProps<T extends object> = { form: UseFormReturn<T, unknown, T>; onSubmit: FormEventHandler<HTMLFormElement> };

export function AcademicEntryForm({ form, onSubmit }: EntryProps<AcademicValues>) {
  const { register, formState: { errors, isSubmitting } } = form;
  return (
    <form onSubmit={onSubmit} noValidate>
      <RequiredNote />
      <Grid>
        <FormField label="Curso ou título" required error={errors.title?.message}>
          {(props) => <Input {...props} {...register("title")} />}
        </FormField>
        <FormField label="Instituição" required error={errors.institution?.message}>
          {(props) => <Input {...props} {...register("institution")} />}
        </FormField>
        <FormField label="Grau" required error={errors.degree?.message}>
          {(props) => <Input {...props} {...register("degree")} />}
        </FormField>
        <FormField label="Inicio" required error={errors.start_date?.message}>
          {(props) => <Input {...props} type="date" {...register("start_date")} />}
        </FormField>
        <FormField label="Conclusão (ou previsão)" error={errors.end_date?.message}>
          {(props) => <Input {...props} type="date" {...register("end_date")} />}
        </FormField>
      </Grid>
      <Actions>
        <Button type="submit" tone="brand" disabled={isSubmitting}>+ Adicionar formação</Button>
      </Actions>
    </form>
  );
}

export function EmploymentEntryForm({ form, onSubmit }: EntryProps<EmploymentValues>) {
  const { register, control, formState: { errors, isSubmitting } } = form;
  return (
    <form onSubmit={onSubmit} noValidate>
      <RequiredNote />
      <Grid>
        <FormField label="Empresa" required error={errors.company_name?.message}>
          {(props) => <Input {...props} {...register("company_name")} />}
        </FormField>
        <FormField label="Cargo" required error={errors.position?.message}>
          {(props) => <Input {...props} {...register("position")} />}
        </FormField>
        <FormField label="Salário" error={errors.salary?.message}>
          {(props) => (
            <Controller control={control} name="salary" render={({ field }) => (
              <Input {...props} {...maskedField(field, maskCurrency)} inputMode="numeric" placeholder="R$ 0,00" />
            )} />
          )}
        </FormField>
        <FormField label="Inicio" required error={errors.start_date?.message}>
          {(props) => <Input {...props} type="date" {...register("start_date")} />}
        </FormField>
        <FormField label="Saida" error={errors.end_date?.message}>
          {(props) => <Input {...props} type="date" {...register("end_date")} />}
        </FormField>
      </Grid>
      <Actions>
        <Button type="submit" tone="brand" disabled={isSubmitting}>+ Adicionar experiência</Button>
      </Actions>
    </form>
  );
}

type LinkProps = EntryProps<LinkValues> & { kind: "profissional" | "social"; titleExample: string };

export function LinkEntryForm({ form, onSubmit, kind, titleExample }: LinkProps) {
  const { register, formState: { errors, isSubmitting } } = form;
  return (
    <form onSubmit={onSubmit} noValidate>
      <Grid>
        <FormField label={`Título (${kind})`} required error={errors.title?.message}>
          {(props) => <Input {...props} placeholder={titleExample} {...register("title")} />}
        </FormField>
        <FormField label="URL" required error={errors.link?.message}>
          {(props) => <Input {...props} type="url" placeholder="https://" {...register("link")} />}
        </FormField>
      </Grid>
      <Actions>
        <Button type="submit" tone="brand" disabled={isSubmitting}>+ Adicionar link {kind}</Button>
      </Actions>
    </form>
  );
}

export function DocumentEntryForm({ form, onSubmit }: EntryProps<DocumentValues>) {
  const { register, control, formState: { errors, isSubmitting } } = form;
  const image = useWatch({ control, name: "image" });
  return (
    <form onSubmit={onSubmit} noValidate>
      <RequiredNote />
      <Grid>
        <FormField label="Nome do documento" required error={errors.document_name?.message}>
          {(props) => <Input {...props} placeholder="Ex: RG, CNH" {...register("document_name")} />}
        </FormField>
        <FormField label="Número" required error={errors.document_number?.message}>
          {(props) => <Input {...props} {...register("document_number")} />}
        </FormField>
      </Grid>
      <FormField label="Arquivo (opcional)" error={errors.image?.message}>
        {(props) => (
          <Dropzone>
            {image ? image.name : "Toque para escolher um arquivo (opcional)"}
            <Controller control={control} name="image" render={({ field }) => (
              <input {...props} type="file" accept="image/*,.pdf" hidden onChange={(event) => field.onChange(event.target.files?.[0] ?? null)} />
            )} />
          </Dropzone>
        )}
      </FormField>
      <Actions>
        <Button type="submit" tone="brand" disabled={isSubmitting}>+ Adicionar documento</Button>
      </Actions>
    </form>
  );
}
