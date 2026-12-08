import api from "../../../configs/api";
import type { AdminRecruiter } from "./dto";

// Quem tem papel no Profyla na empresa em uso. Convidar e remover pessoas é na tela de equipe (services/team).
export async function listRecruiters(): Promise<AdminRecruiter.Item[]> {
  const response = await api.get<AdminRecruiter.Item[]>("/api/company/recruiters");
  return response.data ?? [];
}

export async function getRecruiter(userId: number): Promise<AdminRecruiter.Item> {
  const response = await api.get<AdminRecruiter.Item>(`/api/company/recruiter/${userId}`);
  return response.data;
}
