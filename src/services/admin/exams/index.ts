import api from "../../../configs/api";
import type { TemplateScope } from "../forms";
import type { AdminExam } from "./dto";

export function examsApi(scope: TemplateScope) {
  const base = `/api/${scope}`;
  return {
    async list(): Promise<AdminExam.Item[]> {
      const response = await api.get<AdminExam.Item[]>(`${base}/exams`);
      return response.data ?? [];
    },

    async get(id: number): Promise<AdminExam.Item> {
      const response = await api.get<AdminExam.Item>(`${base}/exam/${id}`);
      return response.data;
    },

    async create(params: AdminExam.UpsertParams): Promise<void> {
      await api.post(`${base}/exam`, params);
    },

    async update(id: number, params: Partial<AdminExam.UpsertParams>): Promise<void> {
      await api.patch(`${base}/exam/${id}`, params);
    },

    async remove(id: number): Promise<void> {
      await api.delete(`${base}/exam/${id}`);
    },

    async createQuestion(id: number, params: AdminExam.CreateQuestionParams): Promise<void> {
      await api.post(`${base}/exam/${id}/question`, params);
    },

    async updateQuestion(
      examId: number,
      questionId: number,
      params: Partial<AdminExam.CreateQuestionParams>,
    ): Promise<void> {
      await api.patch(`${base}/exam/${examId}/question/${questionId}`, params);
    },

    async removeQuestion(examId: number, questionId: number): Promise<void> {
      await api.delete(`${base}/exam/${examId}/question/${questionId}`);
    },
  };
}

export const companyExams = examsApi("company");
export const platformExams = examsApi("platform");

/** "Duplicar para minha empresa": copia um modelo de prova (da plataforma ou da empresa) para a empresa. */
export async function duplicateExam(id: number): Promise<AdminExam.Item> {
  const response = await api.post<AdminExam.Item>(`/api/company/exam/${id}/duplicate`);
  return response.data;
}

export const listExams = companyExams.list;
