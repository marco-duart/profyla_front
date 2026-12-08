import { AuthCard } from "../../components/AuthCard";
import { ActionButton, Actions, Note } from "../../components/AuthCard/styles";
import { clearSignedOut, wasSignedOut } from "../../auth/signed-out-flag";
import { sessionStore } from "../../auth/storage";
import { useAuth } from "../../hooks/useAuth";

/**
 * Entrada única: "Entrar" ou "Criar conta grátis". Sem formulário nem senha aqui: tudo acontece na tela da
 * conta Maaxis, a mesma de outros sistemas da Maaxis (MostraAi, Dita, Rasttro).
 */
export function EntryScreen({ returnTo = "/" }: { returnTo?: string }) {
  const { login, signup } = useAuth();
  const left = wasSignedOut(sessionStore());

  const go = (action: (to: string) => Promise<void>, to: string) => {
    clearSignedOut(sessionStore());
    void action(to);
  };

  return (
    <AuthCard
      title={left ? "Você saiu" : "Entrar no Profyla"}
      subtitle={left ? "Até a próxima!" : "Candidate-se a vagas ou contrate com a sua conta Maaxis."}
    >
      <Actions>
        <ActionButton type="button" onClick={() => go(login, returnTo)}>
          Entrar
        </ActionButton>
        <ActionButton type="button" variant="secondary" onClick={() => go(signup, returnTo)}>
          Criar conta grátis
        </ActionButton>
      </Actions>
      <Note>Uma conta só para todos os sistemas da Maaxis. Se você já usa o MostraAi, o Dita ou o Rasttro, é a mesma.</Note>
      <Actions>
        <ActionButton type="button" variant="ghost" onClick={() => go(signup, "/empresa/nova")}>
          Quero contratar: cadastrar a minha empresa
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
