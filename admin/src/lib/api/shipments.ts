import type {
  AdminShipmentDetail,
  CreateShipmentPayload,
  PaginatedShipmentsResponse,
  ShipmentStatus,
  UpdateShipmentPayload,
  UpdateShipmentStatusPayload,
  UpdateShipmentStatusResult,
} from "@/types/shipment";
import { apiClient } from "./client";

export interface FetchShipmentsParams {
  search?: string;
  status?: ShipmentStatus | "ALL";
  bookingDate?: string;
  sortBy?:
    | "bookingDate"
    | "updatedAt"
    | "trackingNumber"
    | "currentStatus"
    | "expectedDeliveryDate";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export async function fetchShipments(
  params: FetchShipmentsParams = {}
): Promise<PaginatedShipmentsResponse> {
  const query = new URLSearchParams();

  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status && params.status !== "ALL") {
    query.set("status", params.status);
  }
  if (params.bookingDate?.trim()) {
    query.set("bookingDate", params.bookingDate.trim());
  }
  if (params.sortBy) query.set("sortBy", params.sortBy);
  if (params.sortOrder) query.set("sortOrder", params.sortOrder);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const qs = query.toString();
  return apiClient.get<PaginatedShipmentsResponse>(
    `/shipments${qs ? `?${qs}` : ""}`,
    { cache: "no-store" }
  );
}

export async function createShipment(
  payload: CreateShipmentPayload
): Promise<AdminShipmentDetail> {
  return apiClient.post<AdminShipmentDetail>("/shipments", payload);
}

export async function fetchShipmentById(
  id: string
): Promise<AdminShipmentDetail> {
  return apiClient.get<AdminShipmentDetail>(
    `/shipments/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );
}

export async function updateShipment(
  id: string,
  payload: UpdateShipmentPayload
): Promise<AdminShipmentDetail> {
  return apiClient.patch<AdminShipmentDetail>(
    `/shipments/${encodeURIComponent(id)}`,
    payload
  );
}

export async function updateShipmentStatus(
  id: string,
  payload: UpdateShipmentStatusPayload
): Promise<UpdateShipmentStatusResult> {
  return apiClient.patch<UpdateShipmentStatusResult>(
    `/shipments/${encodeURIComponent(id)}/status`,
    payload
  );
}

export async function archiveShipment(
  id: string
): Promise<{ id: string; trackingNumber: string; isArchived: boolean }> {
  return apiClient.delete(`/shipments/${encodeURIComponent(id)}`);
}
