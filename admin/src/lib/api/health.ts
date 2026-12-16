import type { HealthCheckData } from "@/types/api";
import { apiClient } from "./client";

export async function fetchApiHealth(): Promise<HealthCheckData> {
  return apiClient.get<HealthCheckData>("/health", {
    cache: "no-store",
  });
}
