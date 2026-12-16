import type { PublicShipment } from "@/types/shipment";
import { apiClient } from "./client";

export async function trackShipment(
  trackingNumber: string,
  signal?: AbortSignal
): Promise<PublicShipment> {
  const normalized = trackingNumber.trim().toUpperCase();
  return apiClient.get<PublicShipment>(
    `/shipments/track/${encodeURIComponent(normalized)}`,
    {
      cache: "no-store",
      signal,
    }
  );
}
