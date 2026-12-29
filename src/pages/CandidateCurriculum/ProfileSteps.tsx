import type { Ref } from "react";
import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import { maskedField } from "../../utils/form-rules";
import { maskCpf, maskPhone } from "../../utils/masks";
import { Actions, Button, Field, FieldNote, Grid, Input, Select, StepHelp, StepQuestion, Textarea } from "../CandidateKit/styles";
import { FormField, FormGroup, type GroupControlProps, RequiredNote } from "../StaffKit/FormField";
import { QUESTION_KEYS, RESUME_MAX, type ProfileStepId, type ProfileValues } from "./profileSchema";
import { OPEN_QUESTIONS, PURPOSE } from "./texts";

type StepProps = { form: UseFormReturn<ProfileValues> };

type BoolName = "relatives_in_company" | "employee" | "other_incomes" | "smoker" | "alcohol_consumer" | "medication_user";

function BoolToggle({ value, onChange, optional, buttonRef, ...group }: GroupControlProps & {
  value: boolean | null;
  onChange: (next: boolean | null) => void;
  optional: boolean;
  buttonRef: Ref<HTMLButtonElement>;
}) {
  return (
    <Actions {...group}>
      <Button ref={buttonRef} type="button" aria-pressed={value === true} tone={value === true ? "brand" : "ghost"} onClick={() => onChange(true)}>Sim</Button>
      <Button type="button" aria-pressed={value === false} tone={value === false ? "brand" : "ghost"} onClick={() => onChange(false)}>Não</Button>
      {optional && value !== null ? (
        <Button type="button" tone="ghost" onClick={() => onChange(null)}>Limpar</Button>
      ) : null}
    </Actions>
  );
}

function BoolQuestion({ form, name, label, required = false, note }: StepProps & { name: BoolName; label: string; required?: boolean; note?: string }) {
  return (
    <FormGroup label={label} required={required} error={form.formState.errors[name]?.message} hint={note ? <FieldNote>{note}</FieldNote> : undefined}>
      {(group) => (
        <Controller control={form.control} name={name} render={({ field }) => (
          <BoolToggle {...group} optional={!required} value={field.value} onChange={field.onChange} buttonRef={field.ref} />
        )} />
      )}
    </FormGroup>
  );
}

function PhonesStep({ form, askCpf, firstSave }: StepProps & { askCpf: boolean; firstSave: boolean }) {
  const { control, formState: { errors } } = form;
  return (
    <>
      <StepQuestion>Como podemos falar com você?</StepQuestion>
      <StepHelp>Usamos isso para avisar sobre novidades na sua candidatura.</StepHelp>
      {firstSave ? <FieldNote>Depois de salvar, você poderá preencher experiência, formação e links a partir do seu currículo em PDF.</FieldNote> : null}
      <RequiredNote />
      <Grid>
        <FormField label="Celular principal" required error={errors.phone_number1?.message}>
          {(props) => (
            <Controller control={control} name="phone_number1" render={({ field }) => (
              <Input {...props} {...maskedField(field, maskPhone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" />
            )} />
          )}
        </FormField>
        <FormField label="Celular secundário (opcional)" error={errors.phone_number2?.message}>
          {(props) => (
            <Controller control={control} name="phone_number2" render={({ field }) => (
              <Input {...props} {...maskedField(field, maskPhone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" />
            )} />
          )}
        </FormField>
        {askCpf ? (
          <FormField label="CPF (opcional)" error={errors.cpf?.message}>
            {(props) => (
              <Controller control={control} name="cpf" render={({ field }) => (
                <Input {...props} {...maskedField(field, maskCpf)} inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" />
              )} />
            )}
          </FormField>
        ) : null}
      </Grid>
      {askCpf ? <FieldNote>O CPF fica guardado no seu perfil de candidato e ajuda as empresas a conferir seus dados. Você só informa uma vez.</FieldNote> : null}
    </>
  );
}

function AddressStep({ form }: StepProps) {
  const { register, formState: { errors } } = form;
  return (
    <>
      <StepQuestion>Onde você mora?</StepQuestion>
      <RequiredNote />
      <Grid>
        <FormField label="Cidade" required error={errors.address_city?.message}>
          {(props) => <Input {...props} {...register("address_city")} />}
        </FormField>
        <FormField label="Bairro" required error={errors.address_neighborhood?.message}>
          {(props) => <Input {...props} {...register("address_neighborhood")} />}
        </FormField>
      </Grid>
    </>
  );
}

function PersonalStep({ form }: StepProps) {
  const { register, formState: { errors } } = form;
  return (
    <>
      <StepQuestion>Um pouco sobre você</StepQuestion>
      <RequiredNote />
      <Grid>
        <FormField label="Data de nascimento" required error={errors.birthdate?.message}>
          {(props) => <Input {...props} type="date" {...register("birthdate")} />}
        </FormField>
        <FormField label="Naturalidade" required error={errors.birthplace?.message}>
          {(props) => <Input {...props} placeholder="Cidade onde nasceu" {...register("birthplace")} />}
        </FormField>
        <FormField label="Gênero" required error={errors.gender?.message}>
          {(props) => <Input {...props} {...register("gender")} />}
        </FormField>
        <FormField label="Estado civil (opcional)" error={errors.marital_status?.message} hint={<FieldNote>{PURPOSE.family}</FieldNote>}>
          {(props) => (
            <Select {...props} {...register("marital_status")}>
              <option value="">Selecione</option>
              <option value="Solteiro(a)">Solteiro(a)</option>
              <option value="Casado(a)">Casado(a)</option>
              <option value="Divorciado(a)">Divorciado(a)</option>
              <option value="Viuvo(a)">Viúvo(a)</option>
              <option value="Uniao estavel">União estável</option>
            </Select>
          )}
        </FormField>
      </Grid>
    </>
  );
}

function FamilyStep({ form }: StepProps) {
  const { register, formState: { errors } } = form;
  return (
    <>
      <StepQuestion>Família</StepQuestion>
      <StepHelp>Todas as perguntas desta etapa são opcionais. Você pode seguir sem preencher.</StepHelp>
      <Grid>
        <FormField label="Nome da mãe (opcional)" error={errors.mother_name?.message}>
          {(props) => <Input {...props} {...register("mother_name")} />}
        </FormField>
        <FormField label="Nome do cônjuge (opcional)" error={errors.spouse_name?.message}>
          {(props) => <Input {...props} {...register("spouse_name")} />}
        </FormField>
        <FormField label="Número de filhos (opcional)" error={errors.number_of_children?.message}>
          {(props) => (
            <Input {...props} type="number" min={0} {...register("number_of_children", { setValueAs: (value) => (value === "" || value === null ? null : Number(value)) })} />
          )}
        </FormField>
      </Grid>
      <FieldNote>{PURPOSE.family}</FieldNote>
      <BoolQuestion form={form} name="relatives_in_company" label="Você tem parentes trabalhando na empresa? (opcional)" note={PURPOSE.habits} />
    </>
  );
}

function HabitsStep({ form }: StepProps) {
  const { register, formState: { errors } } = form;
  return (
    <>
      <StepQuestion>Moradia e hábitos</StepQuestion>
      <RequiredNote />
      <Grid>
        <FormField label="Situação de moradia" required error={errors.residence_status?.message}>
          {(props) => (
            <Select {...props} {...register("residence_status")}>
              <option value="">Selecione</option>
              <option value="Propria">Própria</option>
              <option value="Alugada">Alugada</option>
              <option value="Financiada">Financiada</option>
              <option value="Com familiares">Com familiares</option>
            </Select>
          )}
        </FormField>
        <FormField label="Bens que possui (opcional)" error={errors.possessions?.message} hint={<FieldNote>{PURPOSE.financial}</FieldNote>}>
          {(props) => <Input {...props} placeholder="Ex: carro, notebook" {...register("possessions")} />}
        </FormField>
        <FormField label="Pessoa com deficiência (PCD) (opcional)" error={errors.pcd?.message} hint={<FieldNote>{PURPOSE.health}</FieldNote>}>
          {(props) => (
            <Select {...props} {...register("pcd")}>
              <option value="">Prefiro não informar</option>
              <option value="Nao">Não</option>
              <option value="Sim">Sim</option>
            </Select>
          )}
        </FormField>
      </Grid>
      <BoolQuestion form={form} name="employee" label="Esta empregado atualmente?" required />
      <BoolQuestion form={form} name="other_incomes" label="Possui outras rendas? (opcional)" note={PURPOSE.financial} />
      <BoolQuestion form={form} name="smoker" label="Fumante? (opcional)" note={PURPOSE.habits} />
      <BoolQuestion form={form} name="alcohol_consumer" label="Consome bebida alcoólica? (opcional)" note={PURPOSE.habits} />
      <BoolQuestion form={form} name="medication_user" label="Faz uso contínuo de medicação? (opcional)" note={PURPOSE.health} />
    </>
  );
}

function ResumeStep({ form }: StepProps) {
  const { register, control, formState: { errors } } = form;
  const resume = useWatch({ control, name: "resume" });
  return (
    <>
      <StepQuestion>Resumo profissional</StepQuestion>
      <StepHelp>Duas ou três frases sobre seu perfil e objetivos já ajudam bastante.</StepHelp>
      <RequiredNote />
      <FormField label="Resumo profissional" required error={errors.resume?.message}>
        {(props) => <Textarea {...props} maxLength={RESUME_MAX} placeholder="Conte um pouco sobre sua trajetória e o que você busca agora." {...register("resume")} />}
      </FormField>
      <FieldNote>{resume.length}/{RESUME_MAX} caracteres</FieldNote>
    </>
  );
}

function QuestionsStep({ form }: StepProps) {
  return (
    <>
      <StepQuestion>Um pouco mais sobre você</StepQuestion>
      {QUESTION_KEYS.map((key, index) => (
        <Field key={key}>
          {OPEN_QUESTIONS[index]}
          <Textarea {...form.register(key)} />
        </Field>
      ))}
    </>
  );
}

const STEPS = {
  phones: PhonesStep,
  address: AddressStep,
  personal: PersonalStep,
  family: FamilyStep,
  habits: HabitsStep,
  resume: ResumeStep,
  questions: QuestionsStep,
};

export function ProfileStep({ step, ...props }: StepProps & { step: ProfileStepId; askCpf: boolean; firstSave: boolean }) {
  const Step = STEPS[step];
  return <Step {...props} />;
}
