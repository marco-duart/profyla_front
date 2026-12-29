import { z } from "zod";
import type { CreateCandidateProfile } from "../../services/candidates/dto";
import type { CurriculumData } from "../../services/curriculum/dto";
import { requiredText } from "../../utils/form-rules";
import { isValidCpf, maskPhone, onlyDigits } from "../../utils/masks";

export const RESUME_MAX = 2000;

export const QUESTION_KEYS = ["first_question", "second_question", "third_question", "fourth_question", "fifth_question"] as const;

const optionalBool = z.boolean().nullable();

export const profileSchema = z.object({
  phone_number1: requiredText("Informe o celular principal."),
  phone_number2: z.string(),
  cpf: z.string().refine((value) => onlyDigits(value) === "" || isValidCpf(value), "Esse CPF não parece certo. Confira os números."),
  address_city: requiredText("Informe a cidade."),
  address_neighborhood: requiredText("Informe o bairro."),
  birthdate: z.string().min(1, "Informe a data de nascimento."),
  birthplace: requiredText("Informe a naturalidade."),
  gender: requiredText("Informe o gênero."),
  marital_status: z.string(),
  mother_name: z.string(),
  spouse_name: z.string(),
  number_of_children: z.number().nullable(),
  relatives_in_company: optionalBool,
  residence_status: z.string().min(1, "Informe a situação de moradia."),
  possessions: z.string(),
  pcd: z.string(),
  employee: optionalBool.refine((value): boolean => value !== null, "Informe se você está empregado atualmente antes de continuar."),
  other_incomes: optionalBool,
  smoker: optionalBool,
  alcohol_consumer: optionalBool,
  medication_user: optionalBool,
  resume: requiredText("Escreva o resumo profissional."),
  first_question: z.string(),
  second_question: z.string(),
  third_question: z.string(),
  fourth_question: z.string(),
  fifth_question: z.string(),
});

export type ProfileValues = z.infer<typeof profileSchema>;
export type ProfileField = keyof ProfileValues;

/** Campos de cada etapa, na ordem em que aparecem na tela. */
export const PROFILE_STEP_FIELDS = {
  phones: ["phone_number1", "phone_number2", "cpf"],
  address: ["address_city", "address_neighborhood"],
  personal: ["birthdate", "birthplace", "gender", "marital_status"],
  family: ["mother_name", "spouse_name", "number_of_children", "relatives_in_company"],
  habits: ["residence_status", "possessions", "pcd", "employee", "other_incomes", "smoker", "alcohol_consumer", "medication_user"],
  resume: ["resume"],
  questions: [...QUESTION_KEYS],
} as const satisfies Record<string, readonly ProfileField[]>;

export type ProfileStepId = keyof typeof PROFILE_STEP_FIELDS;

export const PROFILE_FIELDS: readonly ProfileField[] = Object.values(PROFILE_STEP_FIELDS).flat();

export const isProfileStep = (step: string): step is ProfileStepId => step in PROFILE_STEP_FIELDS;

export const stepOfField = (field: ProfileField) =>
  (Object.keys(PROFILE_STEP_FIELDS) as ProfileStepId[]).find((step) =>
    (PROFILE_STEP_FIELDS[step] as readonly ProfileField[]).includes(field),
  )!;

export const emptyProfile: ProfileValues = {
  phone_number1: "",
  phone_number2: "",
  cpf: "",
  employee: null,
  resume: "",
  birthplace: "",
  gender: "",
  birthdate: "",
  marital_status: "",
  address_neighborhood: "",
  address_city: "",
  mother_name: "",
  spouse_name: "",
  number_of_children: null,
  residence_status: "",
  possessions: "",
  other_incomes: null,
  relatives_in_company: null,
  pcd: "",
  smoker: null,
  alcohol_consumer: null,
  medication_user: null,
  first_question: "",
  second_question: "",
  third_question: "",
  fourth_question: "",
  fifth_question: "",
};

/** O que o servidor tem guardado por cima do rascunho (o que ele não tem fica como está). */
export function mergeSavedProfile(current: ProfileValues, saved: NonNullable<CurriculumData.Response["candidate_profile"]>): ProfileValues {
  const merged = Object.fromEntries(
    (Object.keys(current) as ProfileField[]).map((field) => [
      field,
      (saved as Partial<Record<ProfileField, unknown>>)[field] ?? current[field],
    ]),
  ) as ProfileValues;

  return {
    ...merged,
    cpf: current.cpf,
    phone_number1: maskPhone(merged.phone_number1),
    phone_number2: maskPhone(merged.phone_number2),
  };
}

export function toProfileParams({ cpf, ...profile }: ProfileValues): CreateCandidateProfile.Params {
  return {
    ...profile,
    ...(onlyDigits(cpf) ? { cpf: onlyDigits(cpf) } : {}),
    phone_number1: onlyDigits(profile.phone_number1),
    phone_number2: onlyDigits(profile.phone_number2),
    employee: profile.employee!,
    // Sensitive answers left blank are sent as null (never as a made-up default).
    marital_status: profile.marital_status || null,
    mother_name: profile.mother_name.trim() || null,
    spouse_name: profile.spouse_name.trim() || null,
    possessions: profile.possessions.trim() || null,
    pcd: profile.pcd || null,
  };
}
