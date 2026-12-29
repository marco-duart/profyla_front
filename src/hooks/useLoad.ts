import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../utils/api-error";

export type Loaded<T> = { data: T | null; error: string | null; reload: () => void };

/** Carrega um dado da API; `load` precisa ser estável (`useCallback` ou função fora do componente). */
export function useLoad<T>(load: () => Promise<T>, errorMessage: string): Loaded<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    load()
      .then((response) => {
        if (!active) return;
        setData(response);
        setError(null);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, errorMessage));
      });
    return () => {
      active = false;
    };
  }, [load, errorMessage, attempt]);

  const reload = useCallback(() => {
    setError(null);
    setAttempt((current) => current + 1);
  }, []);

  return { data, error, reload };
}
