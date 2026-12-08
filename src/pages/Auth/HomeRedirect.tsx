import { Navigate } from "react-router-dom";
import { CHOOSE_AREA_PATH, decideAfterLogin, readLastArea } from "../../auth/areas";
import { localStore } from "../../auth/storage";
import { Splash } from "../../components/AuthCard";
import { useAuth } from "../../hooks/useAuth";

/** Quem já entrou e abriu a raiz do site: vai para a área certa (ou escolhe, quando tem mais de um papel). */
export function HomeRedirect({ returnTo = "/" }: { returnTo?: string }) {
  const { me } = useAuth();
  if (!me) return <Splash />;

  const decision = decideAfterLogin(me, returnTo, readLastArea(localStore()));
  return <Navigate to={decision.kind === "go" ? decision.to : CHOOSE_AREA_PATH} replace />;
}
