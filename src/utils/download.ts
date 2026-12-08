import axios from "axios";
import api from "../configs/api";

// Em downloads o corpo do erro também chega como arquivo: lê o JSON dele para o resto do app tratar
// (`PLAN_LIMIT` ao exportar sem o plano, por exemplo) como em qualquer outra chamada.
async function readBlobError(error: unknown): Promise<void> {
  if (!axios.isAxiosError(error) || !(error.response?.data instanceof Blob)) return;
  try {
    error.response.data = JSON.parse(await error.response.data.text());
  } catch {
    // Corpo que não é JSON: segue o erro como está.
  }
}

// Files behind authentication are fetched with the API client (so the auth headers go along)
// and then saved through a temporary link; a plain <a href> could not carry the headers.
export async function downloadFile(path: string, fallbackName: string): Promise<void> {
  let response;
  try {
    response = await api.get<Blob>(path, { responseType: "blob" });
  } catch (error) {
    await readBlobError(error);
    throw error;
  }
  const disposition = String(response.headers["content-disposition"] ?? "");
  const filename = /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? fallbackName;
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = decodeURIComponent(filename);
  link.click();
  URL.revokeObjectURL(url);
}
