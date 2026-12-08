import api from "../../../configs/api";
import type { AdminForm } from "./dto";

/** Onde os modelos moram: a empresa (os dela + os da plataforma, só leitura) ou a plataforma (os globais). */
export type TemplateScope = "company" | "platform";

export function formsApi(scope: TemplateScope) {
  const base = `/api/${scope}`;
  return {
    async list(): Promise<AdminForm.Item[]> {
      const response = await api.get<AdminForm.Item[]>(`${base}/forms`);
      return response.data ?? [];
    },

    async get(id: number): Promise<AdminForm.Item> {
      const response = await api.get<AdminForm.Item>(`${base}/form/${id}`);
      return response.data;
    },

    async create(params: AdminForm.UpsertParams): Promise<void> {
      await api.post(`${base}/form`, params);
    },

    async update(id: number, params: Partial<AdminForm.UpsertParams>): Promise<void> {
      await api.patch(`${base}/form/${id}`, params);
    },

    async remove(id: number): Promise<void> {
      await api.delete(`${base}/form/${id}`);
    },

    async createField(id: number, params: AdminForm.FieldParams): Promise<void> {
      await api.post(`${base}/form/${id}/field`, params);
    },

    async updateField(formId: number, fieldId: number, params: Partial<AdminForm.FieldParams>): Promise<void> {
      await api.patch(`${base}/form/${formId}/field/${fieldId}`, params);
    },

    async removeField(formId: number, fieldId: number): Promise<void> {
      await api.delete(`${base}/form/${formId}/field/${fieldId}`);
    },
  };
}

export const companyForms = formsApi("company");
export const platformForms = formsApi("platform");

/** "Duplicar para minha empresa": copia um modelo (da plataforma ou da empresa) para a empresa, que passa a poder editá-lo. */
export async function duplicateForm(id: number): Promise<AdminForm.Item> {
  const response = await api.post<AdminForm.Item>(`/api/company/form/${id}/duplicate`);
  return response.data;
}

export const listForms = companyForms.list;
