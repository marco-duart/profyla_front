import { AuthCard } from "../../components/AuthCard";
import { ActionButton, Actions, Note } from "../../components/AuthCard/styles";
import { clearSignedOut, removedAccount, wasSignedOut } from "../../auth/signed-out-flag";
import { sessionStore } from "../../auth/storage";
import { useAuth } from "../../hooks/useAuth";
import { accountRemovedMessage } from "../../utils/account-deletion";

function heading(): { title: string; subtitle: string } {
  const removed = removedAccount(sessionStore());
  if (removed) return { title: "Conta excluída", subtitle: accountRemovedMessage(removed.loginDeleted) };
  if (wasSignedOut(sessionStore())) return { title: "Você saiu", subtitle: "Até a próxima!" };
  return { title: "Entrar no Profyla", subtitle: "Candidate-se a vagas ou contrate para a sua empresa." };
}

/**
 * Entrada única: "Entrar" ou "Criar conta grátis". Sem formulário nem senha aqui: tudo acontece na tela do login
 * único. Candidato e empresa passam por aqui, então o texto não fala em Conta Maaxis, que é só de empresa.
 */
export function EntryScreen({ returnTo = "/" }: { returnTo?: string }) {
  const { login, signup } = useAuth();
  const { title, subtitle } = heading();

  const go = (action: (to: string) => Promise<void>, to: string) => {
    clearSignedOut(sessionStore());
    void action(to);
  };

  return (
    <AuthCard title={title} subtitle={subtitle}>
      <Actions>
        <ActionButton type="button" onClick={() => go(login, returnTo)}>
          Entrar
        </ActionButton>
        <ActionButton type="button" variant="secondary" onClick={() => go(signup, returnTo)}>
          Criar conta grátis
        </ActionButton>
      </Actions>
      <Note>Você pode usar o mesmo e-mail e senha em outros aplicativos da M.A. Axis.</Note>
      <Actions>
        <ActionButton type="button" variant="ghost" onClick={() => go(signup, "/empresa/nova")}>
          Quero contratar: cadastrar a minha empresa
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
