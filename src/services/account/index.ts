import api from "../../configs/api";
import type { Account, DeleteAccount, EmailPreferences, UpdateAccount } from "./dto";

export async function getAccount(): Promise<Account.Response> {
  const response = await api.get<Account.Response>("/api/account");
  return response.data;
}

export async function updateAccount(params: UpdateAccount.Params): Promise<UpdateAccount.Response> {
  const response = await api.patch<UpdateAccount.Response>("/api/account", params);
  return response.data;
}

export async function uploadPhoto(file: File): Promise<Account.Response> {
  const form = new FormData();
  form.append("photo", file);
  const response = await api.put<Account.Response>("/api/account/photo", form, { headers: { "Content-Type": undefined } });
  return response.data;
}

export async function deletePhoto(): Promise<Account.Response> {
  const response = await api.delete<Account.Response>("/api/account/photo");
  return response.data;
}

// LGPD: direito de acesso (exportação).
export async function exportAccountData(): Promise<Blob> {
  const response = await api.get("/api/account/export", { responseType: "blob" });
  return response.data as Blob;
}

/** Exclui só a conta do Profyla; o servidor diz se o login também foi apagado. */
export async function deleteProfylaAccount(params: DeleteAccount.Params): Promise<DeleteAccount.Response> {
  const response = await api.delete<DeleteAccount.Response>("/api/account", { data: params });
  return response.data;
}

// E-mail preferences (opt-out of non-transactional e-mails).
export async function getEmailPreferences(): Promise<EmailPreferences.Response> {
  const response = await api.get<EmailPreferences.Response>("/api/account/email_preferences");
  return response.data;
}

export async function updateEmailPreferences(
  preferences: Partial<EmailPreferences.Preferences>,
): Promise<EmailPreferences.Response> {
  const response = await api.patch<EmailPreferences.Response>("/api/account/email_preferences", preferences);
  return response.data;
}

// Public (no session): the signed token from the e-mail link is the credential.
export async function unsubscribeFromEmails(token: string, category: EmailPreferences.Category): Promise<void> {
  await api.post("/api/email_preferences/unsubscribe", { token, category });
}
