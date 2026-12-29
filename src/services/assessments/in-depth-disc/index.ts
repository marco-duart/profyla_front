import api from "../../../configs/api";
import type { InDepthDisc } from "./dto";

const BASE_URL = "/api/candidates/in-depth-disc";

export async function getInDepthDiscOverview(): Promise<InDepthDisc.Overview> {
  const response = await api.get<InDepthDisc.Overview>(BASE_URL);
  return response.data;
}

export async function getInDepthDiscQuestions(): Promise<InDepthDisc.Questions> {
  const response = await api.get<InDepthDisc.Questions>(`${BASE_URL}/questions`);
  return response.data;
}

export async function submitInDepthDisc(requestId: number, params: InDepthDisc.SubmitParams): Promise<InDepthDisc.Receipt> {
  const response = await api.post<InDepthDisc.Receipt>(`${BASE_URL}/requests/${requestId}/submit`, params);
  return response.data;
}

export async function declineInDepthDisc(requestId: number): Promise<void> {
  await api.post(`${BASE_URL}/requests/${requestId}/decline`);
}
