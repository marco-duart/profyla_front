import type { KeyValueStorage } from "./storage";

const KEY = "profyla:signedOut";
const REMOVED_KEY = "profyla:accountRemoved";
const LOGIN_DELETED = "login-deleted";
const LOGIN_KEPT = "login-kept";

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
    storage.removeItem(REMOVED_KEY);
  } catch {
    // nada a fazer
  }
}

/** Quem acabou de excluir a conta precisa ler, na volta, se o e-mail e a senha também foram apagados. */
export function markAccountRemoved(storage: KeyValueStorage, loginDeleted: boolean): void {
  try {
    storage.setItem(REMOVED_KEY, loginDeleted ? LOGIN_DELETED : LOGIN_KEPT);
  } catch {
    // Sem armazenamento: a pessoa vê só o aviso de "Você saiu".
  }
}

/** `null` = não houve exclusão; senão, se o login também foi apagado. */
export function removedAccount(storage: KeyValueStorage): { loginDeleted: boolean } | null {
  try {
    const value = storage.getItem(REMOVED_KEY);
    return value === null ? null : { loginDeleted: value === LOGIN_DELETED };
  } catch {
    return null;
  }
}
