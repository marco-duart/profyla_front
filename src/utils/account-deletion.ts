/** Página pública que explica e faz a exclusão (endereço informado à Google Play). */
export const ACCOUNT_DELETION_PATH = "/exclusao-de-conta";

export const DELETE_ACCOUNT_LABEL = "Excluir minha conta do Profyla";

export function accountRemovedMessage(loginDeleted: boolean): string {
  return loginDeleted
    ? "Seus dados do Profyla foram excluídos, e o seu e-mail e senha também foram apagados."
    : "Seus dados do Profyla foram excluídos. O seu e-mail e senha continuam valendo onde mais você os usa.";
}
