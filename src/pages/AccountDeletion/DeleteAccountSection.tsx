import { removedAccount } from "../../auth/signed-out-flag";
import { sessionStore } from "../../auth/storage";
import { useAuth } from "../../hooks/useAuth";
import { ACCOUNT_DELETION_PATH, accountRemovedMessage } from "../../utils/account-deletion";
import { Actions, Button } from "../CandidateKit/styles";
import { DeleteAccountForm } from "./DeleteAccountForm";

/** A página é pública: sem login, oferece entrar e voltar para cá. */
export function DeleteAccountSection() {
  const { status, login, retry } = useAuth();

  if (status === "loading") return <p>Carregando...</p>;
  if (status === "signedIn") return <DeleteAccountForm />;
  if (status === "disabled") return <p>Esta conta não pode entrar. Peça a exclusão por e-mail, como explicado acima.</p>;
  if (status === "unavailable") {
    return (
      <>
        <p>Não conseguimos confirmar o seu login agora. Verifique a internet e tente de novo em instantes.</p>
        <Actions>
          <Button type="button" onClick={() => void retry()}>Tentar de novo</Button>
        </Actions>
      </>
    );
  }

  const removed = removedAccount(sessionStore());
  if (removed) return <p role="status">{accountRemovedMessage(removed.loginDeleted)}</p>;

  return (
    <Actions>
      <Button type="button" tone="danger" onClick={() => void login(ACCOUNT_DELETION_PATH)}>Entrar para excluir minha conta</Button>
    </Actions>
  );
}
