import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import type { CatalogEntry } from "../../services/admin/catalog";
import { createJob, updateJob } from "../../services/admin/jobs";
import type { AdminJob } from "../../services/admin/jobs/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { applyApiFieldErrors } from "../../utils/form-errors";
import { isRemoteModality, MODALITIES, optionsIncluding, REGIMES } from "../../utils/job-options";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { Actions, Button, Form, Grid, Input, Select, Textarea } from "../StaffKit/styles";
import { RequirementPicker } from "./RequirementPicker";
import { JOB_FIELDS, jobSchema, toFormValues, type JobFormValues } from "./schema";

type Props = {
  /** `null` = vaga nova. */
  job: AdminJob.Item | null;
  skillsCatalog: CatalogEntry[];
  knowledgesCatalog: CatalogEntry[];
  onSaved: () => void;
  onClear: () => void;
};

// id -> required?  (present = wanted by the job; true = hard requirement, counts double in the fit score)
const wantedFrom = (requirements: AdminJob.JobRequirement[] = []) =>
  new Map(requirements.map((entry) => [entry.id, entry.required]));

const requiredIds = (wanted: Map<number, boolean>) => [...wanted].filter(([, required]) => required).map(([id]) => id);

/** O estado inicial vem das props: quem usa troca a `key` para editar outra vaga ou limpar. */
export function JobForm({ job, skillsCatalog, knowledgesCatalog, onSaved, onClear }: Props) {
  const [initialValues] = useState(() => toFormValues(job));
  const [wantedSkills, setWantedSkills] = useState(() => wantedFrom(job?.skills));
  const [wantedKnowledges, setWantedKnowledges] = useState(() => wantedFrom(job?.knowledges));
  const { register, handleSubmit, setError, control, formState: { errors, isSubmitting } } = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: initialValues,
  });
  const modality = useWatch({ control, name: "modality" });

  async function save(values: JobFormValues) {
    const payload = {
      ...values,
      skill_ids: [...wantedSkills.keys()],
      required_skill_ids: requiredIds(wantedSkills),
      knowledge_ids: [...wantedKnowledges.keys()],
      required_knowledge_ids: requiredIds(wantedKnowledges),
    };

    try {
      if (job) await updateJob(job.id, payload);
      else await createJob(payload);
    } catch (error) {
      if (!applyApiFieldErrors(error, JOB_FIELDS, setError)) toast.error(getApiErrorMessage(error, "Erro ao salvar vaga."));
      return;
    }
    toast.success(job ? "Vaga atualizada." : "Vaga criada.");
    onSaved();
  }

  return (
    <Form noValidate onSubmit={handleSubmit(save)}>
      <RequiredNote />
      <Grid>
        <FormField label="Título da vaga" required error={errors.title?.message}>
          {(field) => <Input {...field} {...register("title")} />}
        </FormField>
        <FormField label="Local" required={!isRemoteModality(modality)} error={errors.job_location?.message}>
          {(field) => <Input {...field} {...register("job_location")} />}
        </FormField>
        <FormField label="Modalidade" required error={errors.modality?.message}>
          {(field) => (
            <Select {...field} {...register("modality")}>
              <option value="">Selecione</option>
              {optionsIncluding(MODALITIES, initialValues.modality).map((option) => <option key={option} value={option}>{option}</option>)}
            </Select>
          )}
        </FormField>
        <FormField label="Regime" required error={errors.regime?.message}>
          {(field) => (
            <Select {...field} {...register("regime")}>
              <option value="">Selecione</option>
              {optionsIncluding(REGIMES, initialValues.regime).map((option) => <option key={option} value={option}>{option}</option>)}
            </Select>
          )}
        </FormField>
        <FormField label="Faixa salarial" error={errors.salary?.message}>
          {(field) => <Input {...field} placeholder="Ex.: R$ 4.000 a R$ 6.000" {...register("salary")} />}
        </FormField>
        <FormField label="Jornada" error={errors.work_schedule?.message}>
          {(field) => <Input {...field} {...register("work_schedule")} />}
        </FormField>
        <FormField label="Início (opcional)" error={errors.start_date?.message}>
          {(field) => <Input {...field} type="date" {...register("start_date")} />}
        </FormField>
        <FormField label="Encerramento (opcional)" hint="Deixe vazio para manter a vaga em aberto" error={errors.end_date?.message}>
          {(field) => <Input {...field} type="date" {...register("end_date")} />}
        </FormField>
      </Grid>

      <FormField label="Descrição" required error={errors.description?.message}>
        {(field) => <Textarea {...field} {...register("description")} />}
      </FormField>
      <FormField label="Requisitos" error={errors.requirements?.message}>
        {(field) => <Textarea {...field} {...register("requirements")} />}
      </FormField>

      <RequirementPicker label="Habilidades desejadas" catalog={skillsCatalog} wanted={wantedSkills} onChange={setWantedSkills} />
      <RequirementPicker label="Conhecimentos desejados" catalog={knowledgesCatalog} wanted={wantedKnowledges} onChange={setWantedKnowledges} />

      <Actions>
        <Button tone="brand" type="submit" disabled={isSubmitting}>
          {job ? "Salvar edição" : "Criar vaga"}
        </Button>
        <Button type="button" tone="ghost" onClick={onClear}>
          Limpar
        </Button>
      </Actions>
    </Form>
  );
}
