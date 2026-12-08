import { FiWifiOff, FiSlash } from "react-icons/fi";
import { AuthCard } from "../../components/AuthCard";
import { ActionButton, ActionLink, Actions } from "../../components/AuthCard/styles";
import { useAuth } from "../../hooks/useAuth";
import { AXIS_WHATSAPP } from "../../utils/plan";

/** Conta desativada (suspensa ou excluída) e login fora do ar. */
export function SessionProblem({ kind }: { kind: "disabled" | "unavailable" }) {
  const { logout, retry } = useAuth();

  if (kind === "disabled") {
    return (
      <AuthCard
        title="Conta desativada"
        subtitle="Esta conta não pode entrar. Se você acha que é um engano, fale com o suporte da Maaxis."
      >
        <Actions>
          <ActionLink href={`https://wa.me/${AXIS_WHATSAPP}`} target="_blank" rel="noreferrer">
            Falar com a Maaxis
          </ActionLink>
          <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
            <FiSlash aria-hidden="true" style={{ marginRight: 6 }} /> Sair
          </ActionButton>
        </Actions>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Não foi possível entrar"
      subtitle="Não conseguimos falar com a sua conta Maaxis agora. Verifique a internet e tente de novo em instantes."
    >
      <Actions>
        <ActionButton type="button" onClick={() => void retry()}>
          <FiWifiOff aria-hidden="true" style={{ marginRight: 6 }} /> Tentar de novo
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
