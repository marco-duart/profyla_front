import { useEffect } from "react";
import { writeLastArea, type Area } from "../auth/areas";
import { localStore } from "../auth/storage";

/** Cada área (candidato, empresa, plataforma) lembra que foi a última aberta: com mais de um papel, o próximo login volta para ela. */
export function useRememberArea(area: Area): void {
  useEffect(() => {
    writeLastArea(localStore(), area);
  }, [area]);
}
