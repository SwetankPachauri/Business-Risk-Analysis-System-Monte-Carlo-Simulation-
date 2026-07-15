import axios from "axios";
import type { AnalysisResult, BusinessInputForm } from "./types";

export const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

export async function runAnalysis(payload: BusinessInputForm): Promise<AnalysisResult> {
  const { data } = await api.post<AnalysisResult>("/analyze", payload);
  return data;
}

export async function uploadBusinessInputFile(file: File): Promise<Partial<BusinessInputForm>> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<{ parsed_fields: Partial<BusinessInputForm> }>(
    "/upload/business-input",
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.parsed_fields;
}

export async function exportReport(
  analysis: AnalysisResult,
  format: "json" | "csv" | "pdf"
): Promise<Blob> {
  const { data } = await api.post(`/export/${format}`, analysis, {
    responseType: "blob",
  });
  return data;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface ApiErrorShape {
  detail?: string;
}

export function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const detail = (err.response?.data as ApiErrorShape | undefined)?.detail;
    if (detail) return detail;
    if (err.message) return err.message;
  }
  return "Something went wrong. Please try again.";
}
