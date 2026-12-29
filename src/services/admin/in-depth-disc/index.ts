import api from "../../../configs/api";
import type { AdminInDepthDisc } from "./dto";

const BASE_URL = "/api/company";

export async function getCandidateInDepthDisc(candidateId: number): Promise<AdminInDepthDisc.Overview> {
  const response = await api.get<AdminInDepthDisc.Overview>(`${BASE_URL}/candidate/${candidateId}/in-depth-disc`);
  return response.data;
}

export async function requestInDepthDisc(candidateId: number, applicationId: number | null): Promise<AdminInDepthDisc.Pending> {
  const response = await api.post<AdminInDepthDisc.Pending>(`${BASE_URL}/candidate/${candidateId}/in-depth-disc/requests`, {
    application_id: applicationId,
  });
  return response.data;
}

export async function cancelInDepthDiscRequest(requestId: number): Promise<void> {
  await api.delete(`${BASE_URL}/in-depth-disc/requests/${requestId}`);
}

export async function getInDepthDiscReport(assessmentId: number): Promise<AdminInDepthDisc.Report> {
  const response = await api.get<AdminInDepthDisc.Report>(`${BASE_URL}/in-depth-disc/assessments/${assessmentId}`);
  return response.data;
}
