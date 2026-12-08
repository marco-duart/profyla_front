import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { selectOrganization } from "../../auth/session";
import { AuthCard } from "../../components/AuthCard";
import { ActionButton, ActionLink, Actions, OptionButton, OptionGrid, OptionHint, OptionLabel } from "../../components/AuthCard/styles";
import { useAuth } from "../../hooks/useAuth";
import { activateOrganization } from "../../services/organizations";
import { getApiErrorMessage } from "../../utils/api-error";
import { AXIS_WHATSAPP } from "../../utils/plan";
import { CreateCompanyForm } from "./CreateCompanyForm";

/** Ativa o Profyla numa empresa da conta Maaxis e abre a área da empresa. */
function useActivate() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);

  async function activate(orgId: string) {
    setBusy(orgId);
    try {
      await activateOrganization(orgId);
      selectOrganization(orgId);
      await refresh();
      toast.success("Profyla ativado.");
      navigate("/staff/home", { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível ativar o Profyla agora."));
    } finally {
      setBusy(null);
    }
  }

  return { busy, activate };
}

/** Quem ainda não tem empresa no Profyla: ativar o Profyla numa empresa que já tem na conta, ou cadastrar uma. */
export function OnboardingScreen() {
  const { pendingActivation, roles, logout } = useAuth();
  const { busy, activate } = useActivate();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(pendingActivation.length === 0);

  if (creating) {
    return <CreateCompanyForm onBack={pendingActivation.length > 0 ? () => setCreating(false) : undefined} />;
  }

  return (
    <AuthCard
      title="Ative o Profyla"
      subtitle="Você já tem uma empresa na sua conta Maaxis. Com um toque, o Profyla fica pronto para ela."
    >
      <Actions>
        {pendingActivation.map((item) => (
          <ActionButton key={item.coreOrgId} type="button" disabled={busy !== null} onClick={() => void activate(item.coreOrgId)}>
            {busy === item.coreOrgId ? "Ativando..." : `Ativar o Profyla para ${item.name}`}
          </ActionButton>
        ))}
        <ActionButton type="button" variant="secondary" onClick={() => setCreating(true)}>
          Cadastrar outra empresa
        </ActionButton>
        {roles.includes("candidate") ? (
          <ActionButton type="button" variant="ghost" onClick={() => navigate("/candidate/home")}>
            Ver como candidato
          </ActionButton>
        ) : null}
        <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
          Sair
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}

/** Mais de uma empresa e nenhuma escolhida: a pessoa escolhe com qual vai trabalhar. */
export function ChooseCompanyScreen() {
  const { companies, pendingActivation, selectCompany, logout } = useAuth();
  const { busy, activate } = useActivate();

  return (
    <AuthCard title="Qual empresa você quer abrir?" subtitle="Você pode trocar a qualquer momento, no topo do menu.">
      <OptionGrid>
        {companies.map((company) => (
          <OptionButton key={company.coreOrgId} type="button" onClick={() => selectCompany(company.coreOrgId)}>
            <OptionLabel>{company.name}</OptionLabel>
            <OptionHint>{company.orgStatus.toLowerCase() === "active" ? "Abrir o painel" : "Conta suspensa"}</OptionHint>
          </OptionButton>
        ))}
        {pendingActivation.map((item) => (
          <OptionButton key={item.coreOrgId} type="button" disabled={busy !== null} onClick={() => void activate(item.coreOrgId)}>
            <OptionLabel>{item.name}</OptionLabel>
            <OptionHint>{busy === item.coreOrgId ? "Ativando..." : "Ativar o Profyla para esta empresa"}</OptionHint>
          </OptionButton>
        ))}
      </OptionGrid>
      <Actions>
        <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
          Sair
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}

/** Empresa suspensa (bloqueio), Profyla desativado nela ou pessoa fora da equipe. */
export function CompanyProblemScreen({ kind, orgId }: { kind: "suspended" | "app-inactive" | "not-a-member"; orgId: string }) {
  const { companies, currentCompany, selectCompany, logout, isCompanyAdmin } = useAuth();
  const { busy, activate } = useActivate();
  const name = currentCompany?.name ?? "a sua empresa";
  const others = companies.filter((company) => company.coreOrgId !== orgId);

  const switcher = others.length > 0 ? (
    <ActionButton type="button" variant="secondary" onClick={() => selectCompany(others[0].coreOrgId)}>
      Abrir {others[0].name}
    </ActionButton>
  ) : null;

  if (kind === "suspended") {
    return (
      <AuthCard title="Conta suspensa" subtitle={`O acesso de ${name} está suspenso. Fale com a M.A. Axis para resolver.`}>
        <Actions>
          <ActionLink href={`https://wa.me/${AXIS_WHATSAPP}`} target="_blank" rel="noreferrer">
            Falar com a M.A. Axis
          </ActionLink>
          {switcher}
          <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
            Sair
          </ActionButton>
        </Actions>
      </AuthCard>
    );
  }

  if (kind === "app-inactive") {
    return (
      <AuthCard
        title="O Profyla está desativado"
        subtitle={isCompanyAdmin ? `Ative o Profyla para ${name} para voltar a usar.` : `Peça a um administrador de ${name} para ativar o Profyla.`}
      >
        <Actions>
          {isCompanyAdmin ? (
            <ActionButton type="button" disabled={busy !== null} onClick={() => void activate(orgId)}>
              {busy === orgId ? "Ativando..." : "Ativar"}
            </ActionButton>
          ) : null}
          {switcher}
          <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
            Sair
          </ActionButton>
        </Actions>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Você não faz parte desta equipe" subtitle={`Seu acesso a ${name} no Profyla foi removido. Peça um novo convite a um administrador.`}>
      <Actions>
        {switcher}
        <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
          Sair
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
