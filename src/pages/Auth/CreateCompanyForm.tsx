import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard";
import { ActionButton, Actions, ErrorMessage, FieldGroup, Form, Hint, Input } from "../../components/AuthCard/styles";
import { selectOrganization } from "../../auth/session";
import { useAuth } from "../../hooks/useAuth";
import { createOrganization } from "../../services/organizations";
import { getApiErrorMessage } from "../../utils/api-error";
import { validateCompanyForm, type CompanyFormValues } from "../../utils/company-form";
import { maskCnpj, maskPhone } from "../../utils/masks";

/** "Cadastre a sua empresa": nome, WhatsApp e CNPJ. A empresa nasce na conta Maaxis e o Profyla já vem ativo. */
export function CreateCompanyForm({ onBack }: { onBack?: () => void }) {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState<CompanyFormValues>({ name: "", whatsapp: "", cnpj: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof CompanyFormValues, string>>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    const result = validateCompanyForm(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const created = await createOrganization(result.params);
      // A empresa nova já vira a empresa em uso, antes de recarregar a lista.
      selectOrganization(created.core_org_id);
      await refresh();
      toast.success("Empresa cadastrada.");
      navigate("/staff/home", { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Não foi possível cadastrar a empresa agora. Tente de novo."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthCard
      title="Cadastre a sua empresa"
      subtitle="Leva menos de 2 minutos. Esses dados são da sua conta Maaxis e aparecem também em outros sistemas da Maaxis."
    >
      <Form onSubmit={handleSubmit} noValidate>
        <FieldGroup>
          Nome da empresa
          <Input
            value={values.name}
            onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Ex.: Clínica Vida Plena"
            autoComplete="organization"
            autoFocus
          />
          {errors.name ? <ErrorMessage>{errors.name}</ErrorMessage> : null}
        </FieldGroup>
        <FieldGroup>
          WhatsApp da empresa
          <Hint>É o número que os candidatos e a equipe usam para falar com vocês.</Hint>
          <Input
            inputMode="tel"
            value={values.whatsapp}
            onChange={(event) => setValues((prev) => ({ ...prev, whatsapp: maskPhone(event.target.value) }))}
            placeholder="(62) 99999-9999"
          />
          {errors.whatsapp ? <ErrorMessage>{errors.whatsapp}</ErrorMessage> : null}
        </FieldGroup>
        <FieldGroup>
          CNPJ (opcional)
          <Hint>Você pode informar depois, na tela da empresa.</Hint>
          <Input
            inputMode="numeric"
            value={values.cnpj}
            onChange={(event) => setValues((prev) => ({ ...prev, cnpj: maskCnpj(event.target.value) }))}
            placeholder="00.000.000/0000-00"
          />
          {errors.cnpj ? <ErrorMessage>{errors.cnpj}</ErrorMessage> : null}
        </FieldGroup>
        {serverError ? <ErrorMessage role="alert">{serverError}</ErrorMessage> : null}
        <Actions>
          <ActionButton type="submit" disabled={saving}>
            {saving ? "Cadastrando..." : "Cadastrar a minha empresa"}
          </ActionButton>
          {onBack ? (
            <ActionButton type="button" variant="ghost" onClick={onBack}>
              Voltar
            </ActionButton>
          ) : null}
        </Actions>
      </Form>
    </AuthCard>
  );
}
