import type { EnquiriesListResponse, EnquiryStatus, CustomerEnquiryDto } from "@/types/enquiry";
import { apiClient } from "./client";

export interface ListEnquiriesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: "ALL" | EnquiryStatus;
}

export async function fetchEnquiries(
  params: ListEnquiriesParams = {}
): Promise<EnquiriesListResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.status && params.status !== "ALL") qs.set("status", params.status);

  const query = qs.toString();
  return apiClient.get<EnquiriesListResponse>(
    `/enquiries${query ? `?${query}` : ""}`,
    { cache: "no-store" }
  );
}

export async function updateEnquiry(
  id: string,
  payload: { status: EnquiryStatus; adminNote?: string | null }
): Promise<{ enquiry: CustomerEnquiryDto; message: string }> {
  return apiClient.patch<{ enquiry: CustomerEnquiryDto; message: string }>(
    `/enquiries/${encodeURIComponent(id)}`,
    payload
  );
}

export async function deleteEnquiry(
  id: string
): Promise<{ id: string; message: string }> {
  return apiClient.delete<{ id: string; message: string }>(
    `/enquiries/${encodeURIComponent(id)}`
  );
}
