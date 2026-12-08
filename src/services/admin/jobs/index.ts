import { PAGE_SIZE, type Paged } from "../../pagination";
import api from "../../../configs/api";
import type { AdminJob } from "./dto";

export async function listJobs(): Promise<AdminJob.Item[]> {
  const response = await api.get<AdminJob.Item[]>("/api/company/jobs");
  return response.data ?? [];
}

export async function listJobsPage(page: number, perPage = PAGE_SIZE): Promise<Paged<AdminJob.Item>> {
  const response = await api.get<Paged<AdminJob.Item>>("/api/company/jobs", { params: { page, per_page: perPage } });
  return response.data;
}

export async function getJob(id: number): Promise<AdminJob.Item> {
  const response = await api.get<AdminJob.Item>(`/api/company/job/${id}`);
  return response.data;
}

export async function createJob(params: AdminJob.UpsertParams): Promise<void> {
  await api.post("/api/company/job", params);
}

export async function updateJob(id: number, params: Partial<AdminJob.UpsertParams>): Promise<void> {
  await api.patch(`/api/company/job/${id}`, params);
}

export async function deleteJob(id: number): Promise<void> {
  await api.delete(`/api/company/job/${id}`);
}
