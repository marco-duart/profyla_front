import { type FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "../../components/Avatar";
import { PageSkeleton } from "../../components/PageSkeleton";
import { useAuth } from "../../hooks/useAuth";
import { getCompanyProfile, updateCompanyProfile } from "../../services/company";
import type { CompanyProfile } from "../../services/company/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { buildProfileUpdate, profileToForm, type ProfileFormValues } from "../../utils/company-profile";
import { maskCnpj, maskPhone } from "../../utils/masks";
import { featureEnabled, openProcessLimit, PLAN_FEATURE, planLabel } from "../../utils/plan";
import { portalCompanyUrl } from "../../utils/portal";
import {
  Actions,
  Badge,
  Button,
  Field,
  Grid,
  Hero,
  InfoLabel,
  InfoRow,
  InfoValue,
  Input,
  Lead,
  Meta,
  Page,
  Panel,
  PanelTitle,
} from "../StaffKit/styles";

type Errors = Partial<Record<keyof ProfileFormValues, string>>;

/** Dados da empresa: os da conta Maaxis (valem para todos os apps) e os do Profyla (setor, porte e local). */
export function StaffCompanyPage() {
  const { isCompanyAdmin, portalUrl, refresh, currentCompany } = useAuth();
  const [profile, setProfile] = useState<CompanyProfile.Response | null>(null);
  const [original, setOriginal] = useState<ProfileFormValues | null>(null);
  const [form, setForm] = useState<ProfileFormValues | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getCompanyProfile()
      .then((loaded) => {
        const values = profileToForm(loaded);
        setProfile(loaded);
        setOriginal(values);
        setForm(values);
      })
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <Page><Meta>Não foi possível carregar os dados da empresa agora. Tente de novo em instantes.</Meta></Page>;
  if (!profile || !form || !original) return <PageSkeleton kit="staff" rows={3} />;

  const plan = currentCompany?.plan ?? null;
  const limit = openProcessLimit(plan);
  const portalPlan = portalCompanyUrl(portalUrl, profile.core_org_id, "plano");
  const portalCompany = portalCompanyUrl(portalUrl, profile.core_org_id);

  function set<K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || !original) return;
    const result = buildProfileUpdate(original, form);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (Object.keys(result.params).length === 0) {
      toast("Nada mudou.");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateCompanyProfile(result.params);
      const values = profileToForm(updated);
      setProfile(updated);
      setOriginal(values);
      setForm(values);
      await refresh();
      toast.success("Dados da empresa atualizados.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível salvar os dados da empresa."));
    } finally {
      setSaving(false);
    }
  }

  const readOnly = !isCompanyAdmin;

  return (
    <Page>
      <Hero>
        <h2>Empresa</h2>
        <Lead>
          {readOnly
            ? "Os dados da empresa. Só os administradores podem alterar."
            : "Mantenha os dados da empresa em dia."}
        </Lead>
      </Hero>

      <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "20px" }}>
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
              {portalCompany ? <a href={portalCompany} target="_blank" rel="noreferrer">Trocar no portal da conta Maaxis</a> : null}
            </Meta>
          </div>
          <Grid>
            <Field>
              Nome da empresa
              <Input value={form.company_name} disabled={readOnly} onChange={(event) => set("company_name", event.target.value)} />
              {errors.company_name ? <Meta role="alert">{errors.company_name}</Meta> : null}
            </Field>
            <Field>
              CNPJ
              <Input
                inputMode="numeric"
                placeholder="00.000.000/0000-00"
                value={form.document}
                disabled={readOnly}
                onChange={(event) => set("document", maskCnpj(event.target.value))}
              />
              {errors.document ? <Meta role="alert">{errors.document}</Meta> : null}
            </Field>
            <Field>
              WhatsApp
              <Input
                inputMode="tel"
                placeholder="(62) 99999-9999"
                value={form.whatsapp}
                disabled={readOnly}
                onChange={(event) => set("whatsapp", maskPhone(event.target.value))}
              />
              {errors.whatsapp ? <Meta role="alert">{errors.whatsapp}</Meta> : null}
            </Field>
          </Grid>
        </Panel>

        <Panel>
          <PanelTitle>Dados do Profyla</PanelTitle>
          <Meta>Estes dados valem só para o Profyla.</Meta>
          <Grid>
            <Field>
              Setor
              <Input value={form.sector} disabled={readOnly} onChange={(event) => set("sector", event.target.value)} />
            </Field>
            <Field>
              Porte (quantas pessoas trabalham aqui)
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                value={form.company_size}
                disabled={readOnly}
                onChange={(event) => set("company_size", event.target.value)}
              />
              {errors.company_size ? <Meta role="alert">{errors.company_size}</Meta> : null}
            </Field>
            <Field>
              Local
              <Input value={form.company_location} disabled={readOnly} onChange={(event) => set("company_location", event.target.value)} />
            </Field>
          </Grid>
          {!readOnly ? (
            <Actions>
              <Button type="submit" tone="brand" disabled={saving}>
                {saving ? "Salvando..." : "Salvar"}
              </Button>
            </Actions>
          ) : null}
        </Panel>
      </form>

      <Panel>
        <PanelTitle>Plano</PanelTitle>
        <InfoRow>
          <InfoLabel>Plano atual</InfoLabel>
          <InfoValue>{planLabel(plan)}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Processos abertos ao mesmo tempo</InfoLabel>
          <InfoValue>{limit === null ? "Sem limite" : limit}</InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Exportar candidatos e processos</InfoLabel>
          <InfoValue>
            <Badge tone={featureEnabled(plan, PLAN_FEATURE.export) ? "positive" : "neutral"}>
              {featureEnabled(plan, PLAN_FEATURE.export) ? "Liberado" : "Só no Suporte Axis"}
            </Badge>
          </InfoValue>
        </InfoRow>
        <InfoRow>
          <InfoLabel>Banco de talentos</InfoLabel>
          <InfoValue>
            <Badge tone={featureEnabled(plan, PLAN_FEATURE.talentPool) ? "positive" : "neutral"}>
              {featureEnabled(plan, PLAN_FEATURE.talentPool) ? "Liberado" : "Só no Suporte Axis"}
            </Badge>
          </InfoValue>
        </InfoRow>
        {portalPlan ? (
          <Meta>
            <a href={portalPlan} target="_blank" rel="noreferrer">Ver o plano no portal da conta Maaxis</a>
          </Meta>
        ) : null}
      </Panel>
    </Page>
  );
}
