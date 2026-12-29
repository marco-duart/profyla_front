import { Controller } from "react-hook-form";
import { useApiForm } from "../../hooks/useApiForm";
import type { AdminApplication } from "../../services/admin/applications/dto";
import type { AdminHiring } from "../../services/admin/hirings/dto";
import type { AdminInterview } from "../../services/admin/interviews/dto";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { Actions, Button, Field, Form, Grid, Input, Select, Textarea } from "../StaffKit/styles";
import { INTERVIEW_FIELDS, interviewSchema, STAGE_MESSAGE, toInterviewParams, toInterviewValues } from "./schema";

type Props = {
  /** `null` = entrevista nova. Quem usa troca a `key` para editar outra ou limpar. */
  interview: AdminInterview.Item | null;
  /** Processo só serve para carregar as etapas; não vai para a API. */
  processPicker: { value: string; options: { id: number; title: string }[]; onChange: (id: string) => void };
  stages: AdminHiring.Stage[];
  applications: AdminApplication.Item[];
  onSave: (params: AdminInterview.UpsertParams) => Promise<void>;
  onClear: () => void;
};

/** Sem processo carregado, a etapa que a entrevista já tem continua à vista. */
function stageOptions(stages: AdminHiring.Stage[], interview: AdminInterview.Item | null) {
  if (stages.length > 0 || !interview) return stages;
  return [{ id: interview.stage_id, title: interview.stage_title ?? `Etapa #${interview.stage_id}` }];
}

export function InterviewForm({ interview, processPicker, stages, applications, onSave, onClear }: Props) {
  const { form, submit } = useApiForm({
    schema: interviewSchema,
    defaultValues: toInterviewValues(interview),
    fields: INTERVIEW_FIELDS,
    errorMessage: "Erro ao salvar entrevista.",
  });
  const { register, control, setError, formState: { errors, isSubmitting } } = form;
  const options = stageOptions(stages, interview);

  const save = submit(async (values) => {
    // Trocar de processo não pode mandar, sem aviso, a etapa do processo anterior.
    if (!options.some((stage) => String(stage.id) === values.hiring_process_stage_id)) {
      setError("hiring_process_stage_id", { message: STAGE_MESSAGE }, { shouldFocus: true });
      return;
    }
    await onSave(toInterviewParams(values));
  });

  return (
    <Form noValidate onSubmit={save}>
      <RequiredNote />
      <Grid>
        <Field>
          Processo (para carregar etapas)
          <Select value={processPicker.value} onChange={(event) => processPicker.onChange(event.target.value)}>
            <option value="">Selecione</option>
            {processPicker.options.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
          </Select>
        </Field>
        <FormField label="Candidatura" error={errors.application_status_id?.message}>
          {(props) => (
            // Controlados: as opções chegam depois do valor.
            <Controller control={control} name="application_status_id" render={({ field }) => (
              <Select {...props} {...field}>
                <option value="">Sem candidatura específica</option>
                {applications.map((application) => (
                  <option key={application.id} value={application.id}>
                    #{application.id} - {application.candidate_name || "Candidato"} - {application.job_name}
                  </option>
                ))}
              </Select>
            )} />
          )}
        </FormField>
        <FormField label="Etapa" required error={errors.hiring_process_stage_id?.message}>
          {(props) => (
            <Controller control={control} name="hiring_process_stage_id" render={({ field }) => (
              <Select {...props} {...field}>
                <option value="">Selecione</option>
                {options.map((stage) => <option key={stage.id} value={stage.id}>{stage.title}</option>)}
              </Select>
            )} />
          )}
        </FormField>
        <FormField label="Data e horário" required error={errors.date_time?.message}>
          {(props) => <Input {...props} type="datetime-local" {...register("date_time")} />}
        </FormField>
        <FormField label="Tipo" required error={errors.interview_type?.message}>
          {(props) => <Input {...props} {...register("interview_type")} />}
        </FormField>
        <FormField label="Entrevistador" required error={errors.interviewer?.message}>
          {(props) => <Input {...props} {...register("interviewer")} />}
        </FormField>
        <FormField label="Método" required error={errors.interview_method?.message}>
          {(props) => <Input {...props} {...register("interview_method")} />}
        </FormField>
      </Grid>

      <FormField label="Resumo/instruções" error={errors.resume?.message}>
        {(props) => <Textarea {...props} {...register("resume")} />}
      </FormField>

      <Actions>
        <Button tone="brand" type="submit" disabled={isSubmitting}>
          {interview ? "Salvar" : "Criar entrevista"}
        </Button>
        <Button type="button" tone="ghost" onClick={onClear}>Limpar</Button>
      </Actions>
    </Form>
  );
}
