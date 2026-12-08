import type { Team } from "../services/team/dto";
import { normalizeWhatsapp, whatsappLink } from "./masks";

export const ROLE_LABEL: Record<Team.Role, string> = {
  admin: "Administrador",
  recruiter: "Recrutador",
};

export type InviteChannel = "email" | "whatsapp";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type InviteFormResult =
  | { ok: true; params: Team.InviteParams }
  | { ok: false; error: string };

/** Convite por e-mail ou por WhatsApp: confere o contato e monta o que o servidor espera. */
export function buildInvite(channel: InviteChannel, contact: string, role: Team.Role): InviteFormResult {
  if (channel === "email") {
    const email = contact.trim().toLowerCase();
    if (!EMAIL.test(email)) return { ok: false, error: "Digite um e-mail válido." };
    return { ok: true, params: { email, role } };
  }
  const phone = normalizeWhatsapp(contact);
  if (!phone) return { ok: false, error: "Digite um WhatsApp válido, com DDD." };
  return { ok: true, params: { phone, role } };
}

/** Mensagem pronta para mandar o link do convite pelo WhatsApp. */
export function inviteMessage(companyName: string, inviteUrl: string): string {
  return `Olá! Você foi convidado para a equipe da empresa ${companyName} no Profyla. Entre por este link: ${inviteUrl}`;
}

/** Link do WhatsApp com o convite escrito; vazio quando o convite não tem WhatsApp ou link. */
export function inviteWhatsappHref(phone: string | undefined, companyName: string, inviteUrl: string | undefined): string {
  if (!phone || !inviteUrl) return "";
  return whatsappLink(phone, inviteMessage(companyName, inviteUrl));
}

/** Quem é administrador e já está sozinho não pode sair/ser rebaixado: o servidor também recusa. */
export function isLastAdmin(members: Team.Member[], member: Team.Member): boolean {
  if (member.role !== "admin") return false;
  return members.filter((m) => m.role === "admin" && m.active && !m.support).length <= 1;
}
