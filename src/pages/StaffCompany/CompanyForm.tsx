import { Controller } from "react-hook-form";
import toast from "react-hot-toast";
import { Avatar } from "../../components/Avatar";
import { useApiForm } from "../../hooks/useApiForm";
import type { CompanyProfile } from "../../services/company/dto";
import { buildProfileUpdate, profileToForm } from "../../utils/company-profile";
import { maskedField } from "../../utils/form-rules";
import { maskCnpj, maskPhone } from "../../utils/masks";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { Actions, Button, Form, Grid, Input, Meta, Panel, PanelTitle } from "../StaffKit/styles";
import { COMPANY_FIELDS, companySchema } from "./schema";

type Props = {
  profile: CompanyProfile.Response;
  readOnly: boolean;
  portalUrl: string;
  onSave: (params: CompanyProfile.UpdateParams) => Promise<CompanyProfile.Response>;
};

export function CompanyForm({ profile, readOnly, portalUrl, onSave }: Props) {
  const original = profileToForm(profile);
  const { form, submit } = useApiForm({
    schema: companySchema(original),
    defaultValues: original,
    fields: COMPANY_FIELDS,
    errorMessage: "Não foi possível salvar os dados da empresa.",
  });
  const { register, control, reset, formState: { errors, isSubmitting } } = form;

  const save = submit(async (values) => {
    const result = buildProfileUpdate(original, values);
    if (!result.ok) return;
    if (Object.keys(result.params).length === 0) {
      toast("Nada mudou.");
      return;
    }
    reset(profileToForm(await onSave(result.params)));
    toast.success("Dados da empresa atualizados.");
  });

  return (
    <Form noValidate onSubmit={save} css={{ gap: "$4" }}>
      <Panel>
        <PanelTitle>Dados da conta Maaxis</PanelTitle>
        <Meta>
          Nome, CNPJ, WhatsApp e logo são da conta Maaxis da empresa e valem para todos os sistemas da Maaxis que ela usa.
          Mudar aqui muda em todos.
        </Meta>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Avatar src={profile.logo_url} name={profile.company_name} size={56} />
          <Meta>
            Logo da empresa.{" "}
            {portalUrl ? <a href={portalUrl} target="_blank" rel="noreferrer">Trocar no portal da conta Maaxis</a> : null}
          </Meta>
        </div>
        {readOnly ? null : <RequiredNote />}
        <Grid>
          <FormField label="Nome da empresa" required={!readOnly} error={errors.company_name?.message}>
            {(props) => <Input {...props} disabled={readOnly} {...register("company_name")} />}
          </FormField>
          <FormField label="CNPJ" error={errors.document?.message}>
            {(props) => (
              <Controller control={control} name="document" render={({ field }) => (
                <Input {...props} {...maskedField(field, maskCnpj)} inputMode="numeric" placeholder="00.000.000/0000-00" disabled={readOnly} />
              )} />
            )}
          </FormField>
          <FormField label="WhatsApp" error={errors.whatsapp?.message}>
            {(props) => (
              <Controller control={control} name="whatsapp" render={({ field }) => (
                <Input {...props} {...maskedField(field, maskPhone)} inputMode="tel" placeholder="(62) 99999-9999" disabled={readOnly} />
              )} />
            )}
          </FormField>
        </Grid>
      </Panel>

      <Panel>
        <PanelTitle>Dados do Profyla</PanelTitle>
        <Meta>Estes dados valem só para o Profyla.</Meta>
        <Grid>
          <FormField label="Setor" error={errors.sector?.message}>
            {(props) => <Input {...props} disabled={readOnly} {...register("sector")} />}
          </FormField>
          <FormField label="Porte (quantas pessoas trabalham aqui)" error={errors.company_size?.message}>
            {(props) => <Input {...props} type="number" inputMode="numeric" min={1} disabled={readOnly} {...register("company_size")} />}
          </FormField>
          <FormField label="Local" error={errors.company_location?.message}>
            {(props) => <Input {...props} disabled={readOnly} {...register("company_location")} />}
          </FormField>
        </Grid>
        {!readOnly ? (
          <Actions>
            <Button type="submit" tone="brand" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : "Salvar"}
            </Button>
          </Actions>
        ) : null}
      </Panel>
    </Form>
  );
}
