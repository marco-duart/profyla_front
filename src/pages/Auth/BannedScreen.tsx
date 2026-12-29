import { Link } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard";
import { ActionButton, ActionLink, Actions } from "../../components/AuthCard/styles";
import { useAuth } from "../../hooks/useAuth";
import { ACCOUNT_DELETION_PATH, DELETE_ACCOUNT_LABEL } from "../../utils/account-deletion";
import { AXIS_WHATSAPP } from "../../utils/plan";

/** Conta banida pela moderação do Profyla: a área do candidato fica fechada, mas ela ainda pode excluir a conta. */
export function BannedScreen({ reason }: { reason: string | null }) {
  const { logout, roles } = useAuth();
  const hasCompany = roles.includes("company");

  return (
    <AuthCard
      title="Acesso suspenso"
      subtitle={
        reason
          ? `A sua conta foi suspensa no Profyla. Motivo: ${reason}`
          : "A sua conta foi suspensa no Profyla. Se você acha que é um engano, fale com o suporte do Profyla."
      }
    >
      <Actions>
        <ActionLink href={`https://wa.me/${AXIS_WHATSAPP}`} target="_blank" rel="noreferrer">
          Falar com o suporte
        </ActionLink>
        {hasCompany ? (
          <ActionLink href="/staff/home" style={{ backgroundColor: "transparent", border: "1px solid rgba(255,255,255,0.22)" }}>
            Abrir a área da empresa
          </ActionLink>
        ) : null}
        <ActionButton as={Link} to={ACCOUNT_DELETION_PATH} variant="ghost">{DELETE_ACCOUNT_LABEL}</ActionButton>
        <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
          Sair
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
