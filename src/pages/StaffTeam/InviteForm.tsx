import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { Team } from "../../services/team/dto";
import { getApiErrorMessage, getApiFieldErrors } from "../../utils/api-error";
import { maskedField } from "../../utils/form-rules";
import { maskPhone } from "../../utils/masks";
import { buildInvite, type InviteChannel, ROLE_LABEL } from "../../utils/team";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { Actions, Button, Form, Grid, Input, Meta, Select } from "../StaffKit/styles";
import { inviteSchema, type InviteValues } from "./schema";

type Props = { onInvite: (params: Team.InviteParams, channel: InviteChannel) => Promise<void> };

const CONTACT: Record<InviteChannel, { label: string; type: string; inputMode: "email" | "tel"; placeholder: string; mask: (value: string) => string }> = {
  email: { label: "E-mail da pessoa", type: "email", inputMode: "email", placeholder: "nome@empresa.com.br", mask: (value) => value },
  whatsapp: { label: "WhatsApp da pessoa", type: "tel", inputMode: "tel", placeholder: "(62) 99999-9999", mask: maskPhone },
};

export function InviteForm({ onInvite }: Props) {
  const { register, control, handleSubmit, resetField, clearErrors, setError, formState: { errors, isSubmitting } } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { channel: "email", contact: "", role: "recruiter" },
  });
  const channel = useWatch({ control, name: "channel" });
  const { label, type, inputMode, placeholder, mask } = CONTACT[channel];

  async function send(values: InviteValues) {
    const built = buildInvite(values.channel, values.contact, values.role);
    if (!built.ok) return;
    try {
      await onInvite(built.params, values.channel);
      resetField("contact");
    } catch (error) {
      // A API chama o contato de `email` ou `phone`; o resto fica no aviso do formulário.
      const details = getApiFieldErrors(error);
      const contactError = details.email ?? details.phone;
      if (contactError) setError("contact", { message: contactError }, { shouldFocus: true });
      else setError("root", { message: getApiErrorMessage(error, "Não foi possível enviar o convite.") });
    }
  }

  function changeChannel() {
    resetField("contact");
    clearErrors();
  }

  return (
    <Form noValidate onSubmit={handleSubmit(send)}>
      <RequiredNote />
      <Grid>
        <FormField label="Convidar por" required error={errors.channel?.message}>
          {(props) => (
            <Select {...props} {...register("channel", { onChange: changeChannel })}>
              <option value="email">E-mail</option>
              <option value="whatsapp">WhatsApp</option>
            </Select>
          )}
        </FormField>
        <FormField label={label} required error={errors.contact?.message}>
          {(props) => (
            <Controller control={control} name="contact" render={({ field }) => (
              <Input {...props} {...maskedField(field, mask)} type={type} inputMode={inputMode} placeholder={placeholder} />
            )} />
          )}
        </FormField>
        <FormField label="Papel" required error={errors.role?.message}>
          {(props) => (
            <Select {...props} {...register("role")}>
              <option value="recruiter">{ROLE_LABEL.recruiter}</option>
              <option value="admin">{ROLE_LABEL.admin}</option>
            </Select>
          )}
        </FormField>
      </Grid>
      <Meta>
        {ROLE_LABEL.admin}: cuida da equipe, dos dados da empresa e dos modelos. {ROLE_LABEL.recruiter}: cuida das vagas e dos candidatos.
      </Meta>
      {errors.root ? <Meta role="alert">{errors.root.message}</Meta> : null}
      <Actions>
        <Button type="submit" tone="brand" disabled={isSubmitting}>
          {isSubmitting ? "Enviando..." : "Enviar convite"}
        </Button>
      </Actions>
    </Form>
  );
}
