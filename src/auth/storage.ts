/** O pedaço do `Storage` do navegador que o app usa; facilita trocar por um falso nos testes. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const localStore = (): KeyValueStorage => window.localStorage;
export const sessionStore = (): KeyValueStorage => window.sessionStorage;
