import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import type { usePlanLimit } from "../../hooks/usePlanLimit";
import type { AdminExam } from "../../services/admin/exams/dto";
import type { AdminForm } from "../../services/admin/forms/dto";
import { createHiring, updateHiring } from "../../services/admin/hirings";
import type { AdminHiring } from "../../services/admin/hirings/dto";
import type { AdminJob } from "../../services/admin/jobs/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { applyApiFieldErrors } from "../../utils/form-errors";
import { isGlobalTemplate, TEMPLATE_BADGE } from "../../utils/templates";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { Actions, Button, Form, Grid, Input, Select } from "../StaffKit/styles";
import { HIRING_FIELDS, hiringSchema, toFormValues, type HiringFormValues } from "./schema";
import { STATUS_OPTIONS } from "./status";

type Props = {
  /** `null` = processo novo. */
  process: AdminHiring.Item | null;
  jobs: AdminJob.Item[];
  forms: AdminForm.Item[];
  exams: AdminExam.Item[];
  planLimit: ReturnType<typeof usePlanLimit>;
  onSaved: () => void;
  onClear: () => void;
};

const optionalId = (value: string) => (value ? Number(value) : undefined);
const templateLabel = (item: AdminForm.Item | AdminExam.Item) =>
  isGlobalTemplate(item) ? `${item.title} (${TEMPLATE_BADGE})` : item.title;

async function persist(process: AdminHiring.Item | null, values: HiringFormValues) {
  const { start_date, end_date, status } = values;
  if (process) return updateHiring(process.id, { start_date, end_date, status });

  return createHiring({
    job_id: Number(values.job_id),
    start_date,
    end_date,
    status,
    dynamic_form_id: optionalId(values.dynamic_form_id),
    dynamic_exam_id: optionalId(values.dynamic_exam_id),
  });
}

/** O estado inicial vem das props: quem usa troca a `key` para editar outro processo ou limpar. */
export function HiringForm({ process, jobs, forms, exams, planLimit, onSaved, onClear }: Props) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<HiringFormValues>({
    resolver: zodResolver(hiringSchema),
    defaultValues: toFormValues(process),
  });
  const editing = process !== null;

  async function save(values: HiringFormValues) {
    planLimit.clear();
    try {
      await persist(process, values);
    } catch (error) {
      // Abrir acima do limite do plano: o aviso do plano explica e leva ao Suporte Axis.
      if (planLimit.handle(error)) return;
      if (!applyApiFieldErrors(error, HIRING_FIELDS, setError)) {
        toast.error(getApiErrorMessage(error, "Erro ao salvar processo seletivo."));
      }
      return;
    }
    toast.success(editing ? "Processo atualizado." : "Processo seletivo criado.");
    onSaved();
  }

  return (
    <Form noValidate onSubmit={handleSubmit(save)}>
      <RequiredNote />
      <Grid>
        <FormField label="Vaga" required error={errors.job_id?.message}>
          {(field) => (
            // `disabled` só no elemento: o valor continua no formulário.
            <Select {...field} disabled={editing} {...register("job_id")}>
              <option value="">Selecione</option>
              {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
            </Select>
          )}
        </FormField>
        <FormField label="Status" required error={errors.status?.message}>
          {(field) => (
            <Select {...field} {...register("status")}>
              {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </Select>
          )}
        </FormField>
        <FormField label="Início (opcional)" hint="Deixe vazio para começar hoje" error={errors.start_date?.message}>
          {(field) => <Input {...field} type="date" {...register("start_date")} />}
        </FormField>
        <FormField label="Encerramento (opcional)" hint="Deixe vazio para manter a vaga em aberto" error={errors.end_date?.message}>
          {(field) => <Input {...field} type="date" {...register("end_date")} />}
        </FormField>
        <FormField label="Formulário para TRIAGEM" error={errors.dynamic_form_id?.message}>
          {(field) => (
            <Select {...field} disabled={editing} {...register("dynamic_form_id")}>
              <option value="">Nenhum</option>
              {forms.map((item) => <option key={item.id} value={item.id}>{templateLabel(item)}</option>)}
            </Select>
          )}
        </FormField>
        <FormField label="Prova para TESTE TÉCNICO" error={errors.dynamic_exam_id?.message}>
          {(field) => (
            <Select {...field} disabled={editing} {...register("dynamic_exam_id")}>
              <option value="">Nenhuma</option>
              {exams.map((item) => <option key={item.id} value={item.id}>{templateLabel(item)}</option>)}
            </Select>
          )}
        </FormField>
      </Grid>

      <Actions>
        <Button tone="brand" type="submit" disabled={isSubmitting}>
          {editing ? "Salvar" : "Criar processo"}
        </Button>
        <Button type="button" tone="ghost" onClick={onClear}>
          Limpar
        </Button>
      </Actions>
    </Form>
  );
}
