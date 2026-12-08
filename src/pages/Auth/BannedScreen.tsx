import { AuthCard } from "../../components/AuthCard";
import { ActionButton, ActionLink, Actions } from "../../components/AuthCard/styles";
import { useAuth } from "../../hooks/useAuth";
import { AXIS_WHATSAPP } from "../../utils/plan";

/** Conta banida pela moderação do Profyla: a área do candidato fica fechada (a conta Maaxis continua valendo). */
export function BannedScreen({ reason }: { reason: string | null }) {
  const { logout, roles } = useAuth();
  const hasCompany = roles.includes("company");

  return (
    <AuthCard
      title="Acesso suspenso"
      subtitle={
        reason
          ? `A sua conta foi suspensa no Profyla. Motivo: ${reason}`
          : "A sua conta foi suspensa no Profyla. Se você acha que é um engano, fale com a Maaxis."
      }
    >
      <Actions>
        <ActionLink href={`https://wa.me/${AXIS_WHATSAPP}`} target="_blank" rel="noreferrer">
          Falar com a Maaxis
        </ActionLink>
        {hasCompany ? (
          <ActionLink href="/staff/home" style={{ backgroundColor: "transparent", border: "1px solid rgba(255,255,255,0.22)" }}>
            Abrir a área da empresa
          </ActionLink>
        ) : null}
        <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
          Sair
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
