import { adminEnv } from "@/config/env";
import type { ReceiptFormat, ShipmentReceiptData } from "@/types/receipt";
import { ApiClientError, apiClient } from "./client";

export async function fetchShipmentReceiptData(
  shipmentId: string
): Promise<ShipmentReceiptData> {
  return apiClient.get<ShipmentReceiptData>(
    `/shipments/${encodeURIComponent(shipmentId)}/receipt-data`,
    { cache: "no-store" }
  );
}

export async function downloadShipmentReceiptPdf(
  shipmentId: string,
  format: ReceiptFormat = "a4"
): Promise<{ blob: Blob; filename: string }> {
  const response = await fetch(
    `${adminEnv.apiBaseUrl}/shipments/${encodeURIComponent(
      shipmentId
    )}/receipt?format=${encodeURIComponent(format)}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    let message = `Unable to generate PDF receipt (${response.status}).`;
    let code = "RECEIPT_PDF_ERROR";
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
  const filename =
    match?.[1] ||
    (format === "label" ? "shipping-label.pdf" : "awb-receipt.pdf");
  const blob = await response.blob();
  return { blob, filename };
}
