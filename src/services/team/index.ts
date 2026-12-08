import api from "../../configs/api";
import type { Team } from "./dto";

export async function listTeam(): Promise<Team.Member[]> {
  const response = await api.get<Team.Member[]>("/api/company/team");
  return response.data ?? [];
}

export async function listInvitations(): Promise<Team.Invitation[]> {
  const response = await api.get<Team.Invitation[]>("/api/company/team/invitations");
  return response.data ?? [];
}

/** Convida por e-mail ou WhatsApp. A resposta traz o link do convite para mandar pelo WhatsApp. */
export async function inviteMember(params: Team.InviteParams): Promise<Team.InviteResult> {
  const response = await api.post<Team.InviteResult>("/api/company/team/invitations", params);
  return response.data;
}

export async function revokeInvitation(id: string): Promise<void> {
  await api.delete(`/api/company/team/invitations/${id}`);
}

export async function updateMember(userId: number, params: Team.UpdateParams): Promise<Team.Member> {
  const response = await api.patch<Team.Member>(`/api/company/team/${userId}`, params);
  return response.data;
}

export async function removeMember(userId: number): Promise<void> {
  await api.delete(`/api/company/team/${userId}`);
}
