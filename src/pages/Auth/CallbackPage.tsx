import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CHOOSE_AREA_PATH, decideAfterLogin, readLastArea } from "../../auth/areas";
import { createCallbackRunner } from "../../auth/callback";
import { authStore } from "../../auth/instance";
import { maaxisAuth } from "../../auth/maaxis";
import { startSession } from "../../auth/session";
import { localStore } from "../../auth/storage";
import { AuthCard, Splash } from "../../components/AuthCard";
import { ActionButton, Actions } from "../../components/AuthCard/styles";

const finishLogin = createCallbackRunner({
  completeLogin: () => maaxisAuth.completeLogin(),
  startSession,
});

/** `/auth/callback`: a volta da tela de entrada da conta Maaxis. Decide para onde ir pelo `/api/me`. */
export function CallbackPage() {
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    finishLogin().then(
      (returnTo) => {
        if (!alive) return;
        const { me } = authStore.get();
        // Sem `/api/me` (servidor fora do ar): as telas protegidas mostram o aviso certo.
        if (!me) return navigate(returnTo, { replace: true });
        const decision = decideAfterLogin(me, returnTo, readLastArea(localStore()));
        navigate(decision.kind === "go" ? decision.to : CHOOSE_AREA_PATH, { replace: true });
      },
      () => {
        if (alive) setFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [navigate]);

  if (!failed) return <Splash label="Entrando..." />;

  return (
    <AuthCard title="Não deu para entrar" subtitle="A entrada foi cancelada ou o link venceu. Tente de novo.">
      <Actions>
        <ActionButton type="button" onClick={() => void maaxisAuth.login("/")}>
          Entrar de novo
        </ActionButton>
        <ActionButton type="button" variant="ghost" onClick={() => navigate("/vagas", { replace: true })}>
          Ver as vagas abertas
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
