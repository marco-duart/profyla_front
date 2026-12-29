import { useEffect, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { useAuth } from "../../hooks/useAuth";
import { getCompanyProfile, updateCompanyProfile } from "../../services/company";
import type { CompanyProfile } from "../../services/company/dto";
import { featureEnabled, openProcessLimit, PLAN_FEATURE, planLabel } from "../../utils/plan";
import { portalCompanyUrl } from "../../utils/portal";
import { Badge, Hero, InfoLabel, InfoRow, InfoValue, Lead, Meta, Page, Panel, PanelTitle } from "../StaffKit/styles";
import { CompanyForm } from "./CompanyForm";

/** Dados da empresa: os da conta Maaxis (valem para todos os apps) e os do Profyla (setor, porte e local). */
export function StaffCompanyPage() {
  const { isCompanyAdmin, portalUrl, refresh, currentCompany } = useAuth();
  const [profile, setProfile] = useState<CompanyProfile.Response | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getCompanyProfile()
      .then(setProfile)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <Page><Meta>Não foi possível carregar os dados da empresa agora. Tente de novo em instantes.</Meta></Page>;
  if (!profile) return <PageSkeleton kit="staff" rows={3} />;

  const plan = currentCompany?.plan ?? null;
  const limit = openProcessLimit(plan);
  const portalPlan = portalCompanyUrl(portalUrl, profile.core_org_id, "plano");
  const portalCompany = portalCompanyUrl(portalUrl, profile.core_org_id);

  async function save(params: CompanyProfile.UpdateParams) {
    const updated = await updateCompanyProfile(params);
    setProfile(updated);
    await refresh();
    return updated;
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

      <CompanyForm profile={profile} readOnly={readOnly} portalUrl={portalCompany} onSave={save} />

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
