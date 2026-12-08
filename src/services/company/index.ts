import api from "../../configs/api";
import type { CompanyProfile } from "./dto";

export async function getCompanyProfile(): Promise<CompanyProfile.Response> {
  const response = await api.get<CompanyProfile.Response>("/api/company/profile");
  return response.data;
}

export async function updateCompanyProfile(params: CompanyProfile.UpdateParams): Promise<CompanyProfile.Response> {
  const response = await api.patch<CompanyProfile.Response>("/api/company/profile", params);
  return response.data;
}
