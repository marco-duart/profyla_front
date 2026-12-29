import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { createCandidateProfile } from "../../services/candidates";
import type { CurriculumData } from "../../services/curriculum/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { applyApiFieldErrors } from "../../utils/form-errors";
import {
  emptyProfile,
  isProfileStep,
  mergeSavedProfile,
  PROFILE_FIELDS,
  PROFILE_STEP_FIELDS,
  profileSchema,
  stepOfField,
  toProfileParams,
  type ProfileField,
  type ProfileStepId,
  type ProfileValues,
} from "./profileSchema";

type Options = {
  step: string;
  showStep: (step: ProfileStepId) => void;
  onSaved: (sentCpf: boolean) => Promise<void>;
};

/** Os dados pessoais são um formulário só, dividido em etapas e gravado na última delas. */
export function useProfileForm({ step, showStep, onSaved }: Options) {
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: emptyProfile,
    // O campo com erro pode estar em outra etapa: quem leva o foco até ele é `reveal`.
    shouldFocusError: false,
  });
  const { getFieldState, getValues, handleSubmit, reset, setError, setFocus, subscribe, trigger } = form;
  const pendingFocus = useRef<ProfileField | null>(null);

  useEffect(() => {
    if (!pendingFocus.current) return;
    setFocus(pendingFocus.current);
    pendingFocus.current = null;
  }, [step, setFocus]);

  // Antes de salvar, o React Hook Form não revalida sozinho: o erro some assim que o campo é corrigido.
  useEffect(
    () => subscribe({
      formState: { values: true },
      callback: ({ name }) => {
        if (name && getFieldState(name as ProfileField).invalid) void trigger(name as ProfileField);
      },
    }),
    [subscribe, getFieldState, trigger],
  );

  function reveal(field: ProfileField) {
    const fieldStep = stepOfField(field);
    if (fieldStep === step) {
      setFocus(field);
      return;
    }
    pendingFocus.current = field;
    showStep(fieldStep);
  }

  /** `false` quando a etapa atual tem obrigatório faltando. */
  async function validateStep() {
    if (!isProfileStep(step)) return true;
    return trigger([...PROFILE_STEP_FIELDS[step]], { shouldFocus: true });
  }

  // Montado no clique: `reveal` guarda o campo num ref, que não pode ser passado adiante durante o render.
  const save = () => handleSubmit(
    async (values) => {
      const params = toProfileParams(values);
      try {
        await createCandidateProfile(params);
        toast.success("Dados salvos.");
        await onSaved(Boolean(params.cpf));
      } catch (error) {
        const rejected = applyApiFieldErrors(error, PROFILE_FIELDS, setError);
        if (rejected) reveal(rejected);
        else toast.error(getApiErrorMessage(error, "Erro ao salvar seus dados."));
      }
    },
    (errors) => {
      const first = PROFILE_FIELDS.find((field) => errors[field]);
      if (first) reveal(first);
    },
  )();

  const fill = (saved: NonNullable<CurriculumData.Response["candidate_profile"]>) =>
    reset(mergeSavedProfile(getValues(), saved));

  return { form, save, fill, validateStep };
}
