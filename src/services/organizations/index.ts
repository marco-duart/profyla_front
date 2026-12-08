import api from "../../configs/api";
import type { CompanyProfile } from "../company/dto";
import type { Organization } from "./dto";

/** "Cadastre a sua empresa": a pessoa vira dona e o Profyla já nasce ativo. */
export async function createOrganization(params: Organization.CreateParams): Promise<CompanyProfile.Response> {
  const response = await api.post<CompanyProfile.Response>("/api/company/organizations", params);
  return response.data;
}

/** "Ativar o Profyla para {empresa}": numa empresa que a pessoa já administra na conta Maaxis. */
export async function activateOrganization(orgId: string): Promise<CompanyProfile.Response> {
  const response = await api.post<CompanyProfile.Response>(`/api/company/organizations/${orgId}/activate`);
  return response.data;
}
