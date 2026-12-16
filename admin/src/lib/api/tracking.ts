import { adminEnv } from "@/config/env";
import type {
  AdminTrackingHistoryEntry,
  PaginatedTrackingHistoryResponse,
  ShipmentStatus,
} from "@/types/shipment";
import { ApiClientError, apiClient } from "./client";

export interface FetchTrackingHistoryParams {
  search?: string;
  status?: ShipmentStatus | "ALL";
  location?: string;
  adminId?: string;
  startDate?: string;
  endDate?: string;
  sortOrder?: "desc" | "asc";
  page?: number;
  limit?: number;
  scope?: "all" | "page";
}

export async function fetchGlobalTrackingHistory(
  params: FetchTrackingHistoryParams = {}
): Promise<PaginatedTrackingHistoryResponse> {
  const query = new URLSearchParams();

  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status && params.status !== "ALL") {
    query.set("status", params.status);
  }
  if (params.location?.trim()) query.set("location", params.location.trim());
  if (params.adminId?.trim()) query.set("adminId", params.adminId.trim());
  if (params.startDate?.trim()) query.set("startDate", params.startDate.trim());
  if (params.endDate?.trim()) query.set("endDate", params.endDate.trim());
  if (params.sortOrder) query.set("sortOrder", params.sortOrder);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const qs = query.toString();
  return apiClient.get<PaginatedTrackingHistoryResponse>(
    `/tracking-history${qs ? `?${qs}` : ""}`,
    { cache: "no-store" }
  );
}

export async function fetchShipmentHistory(shipmentId: string): Promise<{
  id: string;
  trackingNumber: string;
  currentStatus: ShipmentStatus;
  currentLocation?: string | null;
  origin: string;
  destination: string;
  trackingHistory: AdminTrackingHistoryEntry[];
}> {
  return apiClient.get(
    `/shipments/${encodeURIComponent(shipmentId)}/history`,
    { cache: "no-store" }
  );
}

export async function downloadTrackingHistoryCsv(
  params: FetchTrackingHistoryParams = {}
): Promise<{ blob: Blob; filename: string }> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status && params.status !== "ALL") query.set("status", params.status);
  if (params.location?.trim()) query.set("location", params.location.trim());
  if (params.adminId?.trim()) query.set("adminId", params.adminId.trim());
  if (params.startDate?.trim()) query.set("startDate", params.startDate.trim());
  if (params.endDate?.trim()) query.set("endDate", params.endDate.trim());
  if (params.sortOrder) query.set("sortOrder", params.sortOrder);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.scope) query.set("scope", params.scope);

  const qs = query.toString();
  const response = await fetch(
    `${adminEnv.apiBaseUrl}/tracking-history/export${qs ? `?${qs}` : ""}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    let message = `Tracking history export failed (${response.status}).`;
    let code = "EXPORT_ERROR";
    try {
      const payload = (await response.json()) as {
        error?: { message?: string; code?: string };
      };
      if (payload?.error?.message) message = payload.error.message;
      if (payload?.error?.code) code = payload.error.code;
    } catch {
      // ignore non-json
    }
    throw new ApiClientError(message, response.status, code);
  }

  const disposition = response.headers.get("content-disposition") ?? "";
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match?.[1] || "tracking-history.csv";
  const blob = await response.blob();
  return { blob, filename };
}
