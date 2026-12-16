import { adminEnv } from "@/config/env";
import type {
  DeliveryPerformanceResponse,
  ReportFilterParams,
  ReportShipmentsResponse,
  ReportSummaryMetrics,
  ShipmentVolumeResponse,
  StatusDistributionItem,
  TopDestinationItem,
} from "@/types/reports";
import { ApiClientError, apiClient } from "./client";

function buildReportQueryString(params: ReportFilterParams = {}): string {
  const query = new URLSearchParams();
  if (params.startDate?.trim()) query.set("startDate", params.startDate.trim());
  if (params.endDate?.trim()) query.set("endDate", params.endDate.trim());
  if (params.status && params.status !== "ALL") query.set("status", params.status);
  if (params.origin?.trim()) query.set("origin", params.origin.trim());
  if (params.destination?.trim()) {
    query.set("destination", params.destination.trim());
  }
  if (params.shipmentType?.trim() && params.shipmentType !== "ALL") {
    query.set("shipmentType", params.shipmentType.trim());
  }
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.groupBy) query.set("groupBy", params.groupBy);
  if (params.sortBy) query.set("sortBy", params.sortBy);
  if (params.sortOrder) query.set("sortOrder", params.sortOrder);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.scope) query.set("scope", params.scope);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchReportSummary(
  params: ReportFilterParams = {}
): Promise<ReportSummaryMetrics> {
  const qs = buildReportQueryString(params);
  const res = await apiClient.get<{ summary: ReportSummaryMetrics }>(
    `/reports/summary${qs}`,
    { cache: "no-store" }
  );
  return res.summary;
}

export async function fetchShipmentVolume(
  params: ReportFilterParams = {}
): Promise<ShipmentVolumeResponse> {
  const qs = buildReportQueryString(params);
  return apiClient.get<ShipmentVolumeResponse>(`/reports/shipment-volume${qs}`, {
    cache: "no-store",
  });
}

export async function fetchStatusDistribution(
  params: ReportFilterParams = {}
): Promise<StatusDistributionItem[]> {
  const qs = buildReportQueryString(params);
  const res = await apiClient.get<{ items: StatusDistributionItem[] }>(
    `/reports/status-distribution${qs}`,
    { cache: "no-store" }
  );
  return res.items;
}

export async function fetchDeliveryPerformance(
  params: ReportFilterParams = {}
): Promise<DeliveryPerformanceResponse> {
  const qs = buildReportQueryString(params);
  return apiClient.get<DeliveryPerformanceResponse>(
    `/reports/delivery-performance${qs}`,
    { cache: "no-store" }
  );
}

export async function fetchTopDestinations(
  params: ReportFilterParams = {}
): Promise<TopDestinationItem[]> {
  const qs = buildReportQueryString(params);
  const res = await apiClient.get<{ items: TopDestinationItem[] }>(
    `/reports/top-destinations${qs}`,
    { cache: "no-store" }
  );
  return res.items;
}

export async function fetchReportShipments(
  params: ReportFilterParams = {}
): Promise<ReportShipmentsResponse> {
  const qs = buildReportQueryString(params);
  return apiClient.get<ReportShipmentsResponse>(`/reports/shipments${qs}`, {
    cache: "no-store",
  });
}

export async function downloadReportCsv(
  params: ReportFilterParams = {}
): Promise<{ blob: Blob; filename: string }> {
  const qs = buildReportQueryString(params);
  const response = await fetch(`${adminEnv.apiBaseUrl}/reports/export${qs}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    let message = `CSV export failed (${response.status}).`;
    let code = "EXPORT_ERROR";
    try {
      const payload = (await response.json()) as {
        error?: { message?: string; code?: string };
      };
      if (payload?.error?.message) message = payload.error.message;
      if (payload?.error?.code) code = payload.error.code;
    } catch {
      // ignore non-json error body
    }
    throw new ApiClientError(message, response.status, code);
  }

  const disposition = response.headers.get("content-disposition") ?? "";
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match?.[1] || "shipment-report.csv";
  const blob = await response.blob();
  return { blob, filename };
}
