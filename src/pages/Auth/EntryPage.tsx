import { useSearchParams } from "react-router-dom";
import { safeReturnTo } from "../../auth/return-to";
import { Splash } from "../../components/AuthCard";
import { useAuth } from "../../hooks/useAuth";
import { HomeRedirect } from "./HomeRedirect";
import { EntryScreen } from "./EntryScreen";
import { SessionProblem } from "./SessionProblem";

/** `/entrar`: para onde se volta depois de "Sair" e o destino dos links "Entrar" das páginas públicas. */
export function EntryPage() {
  const { status } = useAuth();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get("redirect"));

  if (status === "loading") return <Splash />;
  if (status === "signedIn") return <HomeRedirect returnTo={returnTo} />;
  if (status === "disabled" || status === "unavailable") return <SessionProblem kind={status} />;
  return <EntryScreen returnTo={returnTo} />;
}

