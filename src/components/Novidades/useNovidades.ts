import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { novidadesService, type NovidadesPlacement } from "../../services/novidades";
import type { Novidade } from "../../utils/novidades";

/** `data` é null enquanto carrega; erro e painel fora chegam como lista vazia (o serviço já trata). */
export function useNovidades(placement: NovidadesPlacement): { data: Novidade[] | null; loading: boolean } {
  // Na área da empresa o público do aviso depende da empresa em uso: trocar de empresa busca de novo.
  const { currentCompany } = useAuth();
  const orgKey = currentCompany?.coreOrgId ?? null;
  const [state, setState] = useState<{ placement: NovidadesPlacement; orgKey: string | null; items: Novidade[] } | null>(null);

  useEffect(() => {
    let active = true;
    void novidadesService.list(placement).then((items) => {
      if (active) setState({ placement, orgKey, items });
    });
    return () => {
      active = false;
    };
  }, [placement, orgKey]);

  const ready = state?.placement === placement && state.orgKey === orgKey;
  return { data: ready ? state.items : null, loading: !ready };
}
