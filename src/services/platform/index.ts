import api from "../../configs/api";
import { PAGE_SIZE, type Paged } from "../pagination";
import type { Platform } from "./dto";

export async function listUsersPage(
  page: number,
  search?: string,
  perPage = PAGE_SIZE,
): Promise<Paged<Platform.User>> {
  const response = await api.get<Paged<Platform.User>>("/api/platform/users", {
    params: { page, per_page: perPage, search: search || undefined },
  });
  return response.data;
}

export async function banUser(userId: number, banReason: string): Promise<void> {
  await api.post("/api/platform/ban", { user_id: userId, ban_reason: banReason });
}

export async function unbanUser(userId: number): Promise<void> {
  await api.post("/api/platform/unban", { user_id: userId });
}

export async function getPlatformMetrics(): Promise<Platform.Metrics> {
  const response = await api.get<Platform.Metrics>("/api/platform/metrics");
  return response.data;
}

// Catálogos globais: a equipe Maaxis mantém, as empresas só leem. Competências e conhecimentos usam /skill e
// /knowledge para criar e apagar; perfis usam /profile.
const ITEM_PATH: Record<Platform.CatalogKind, string> = {
  skills: "skill",
  knowledges: "knowledge",
  profiles: "profile",
};

export async function listCatalog(kind: Platform.CatalogKind): Promise<Platform.CatalogEntry[]> {
  const response = await api.get<Platform.CatalogEntry[]>(`/api/platform/${kind}`);
  return response.data ?? [];
}

export async function createCatalogEntry(kind: Platform.CatalogKind, title: string): Promise<void> {
  await api.post(`/api/platform/${ITEM_PATH[kind]}`, { title });
}

export async function deleteCatalogEntry(kind: Platform.CatalogKind, id: number): Promise<void> {
  await api.delete(`/api/platform/${ITEM_PATH[kind]}/${id}`);
}
