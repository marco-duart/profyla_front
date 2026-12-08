import type { KeyValueStorage } from "./storage";

const KEY = "profyla:signedOut";

/**
 * Recado que atravessa o "Sair": o logout leva a pessoa ao Core e de volta, e a memória do React se perde.
 * Com ele, ao voltar mostramos "Você saiu" em vez de jogar a pessoa direto na tela de entrada.
 */
export function markSignedOut(storage: KeyValueStorage): void {
  try {
    storage.setItem(KEY, "1");
  } catch {
    // Sem armazenamento: a pessoa só não vê o aviso de "Você saiu".
  }
}

export function wasSignedOut(storage: KeyValueStorage): boolean {
  try {
    return storage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function clearSignedOut(storage: KeyValueStorage): void {
  try {
    storage.removeItem(KEY);
  } catch {
    // nada a fazer
  }
}
