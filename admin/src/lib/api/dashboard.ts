import type {
  AdminShipmentItem,
  DashboardStats,
  RecentActivityItem,
} from "@/types/shipment";
import { apiClient } from "./client";

export async function fetchDashboardStats(): Promise<DashboardStats> {
  return apiClient.get<DashboardStats>("/dashboard/stats", {
    cache: "no-store",
  });
}

export async function fetchRecentShipments(
  limit = 8
): Promise<AdminShipmentItem[]> {
  return apiClient.get<AdminShipmentItem[]>(
    `/dashboard/recent-shipments?limit=${limit}`,
    {
      cache: "no-store",
    }
  );
}

export async function fetchRecentActivity(
  limit = 8
): Promise<RecentActivityItem[]> {
  return apiClient.get<RecentActivityItem[]>(
    `/dashboard/recent-activity?limit=${limit}`,
    {
      cache: "no-store",
    }
  );
}
