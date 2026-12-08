import api from "../../configs/api";
import type { Me } from "./dto";

export async function getMe(): Promise<Me.Response> {
  const response = await api.get<Me.Response>("/api/me");
  return response.data;
}
