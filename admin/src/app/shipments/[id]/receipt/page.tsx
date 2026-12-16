"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { AwbReceiptView } from "@/components/receipts/AwbReceiptView";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ApiClientError } from "@/lib/api/client";
import {
  downloadShipmentReceiptPdf,
  fetchShipmentReceiptData,
} from "@/lib/api/receipts";
import { triggerBlobDownload } from "@/lib/download";
import type { ReceiptFormat, ShipmentReceiptData } from "@/types/receipt";

export default function ShipmentReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFormat: ReceiptFormat =
    searchParams.get("format") === "label" ? "label" : "a4";

  const [format, setFormat] = useState<ReceiptFormat>(initialFormat);
  const [data, setData] = useState<ShipmentReceiptData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const loadReceipt = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchShipmentReceiptData(id);
      setData(res);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load consignment receipt."
      );
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    void loadReceipt();
  }, [loadReceipt]);

  const handleDownloadPdf = async (selectedFormat: ReceiptFormat) => {
    setIsDownloadingPdf(true);
    setError(null);
    try {
      const { blob, filename } = await downloadShipmentReceiptPdf(
        id,
        selectedFormat
      );
      triggerBlobDownload(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate PDF receipt."
      );
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <AdminLayout
      pageTitle="AWB / Consignment Receipt"
      breadcrumb={["Dashboard", "Shipments", "AWB Receipt"]}
    >
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href={`/shipments/${encodeURIComponent(id)}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Shipment Details
          </Link>

          <Button
            variant="ghost"
            size="sm"
            disabled={isLoading}
            onClick={() => void loadReceipt()}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
            />
            Reload Receipt Data
          </Button>
        </div>

        {error ? (
          <Card className="border-red-200 p-6 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadReceipt()}
              >
                Retry
              </Button>
            </div>
          </Card>
        ) : null}

        {isLoading ? (
          <Card className="p-10 text-center text-xs text-zinc-500">
            Generating CODE128 barcode, QR tracking code, and AWB consignment receipt...
          </Card>
        ) : data ? (
          <AwbReceiptView
            data={data}
            format={format}
            onFormatChange={setFormat}
            onDownloadPdf={(fmt) => void handleDownloadPdf(fmt)}
            isDownloadingPdf={isDownloadingPdf}
          />
        ) : null}
      </div>
    </AdminLayout>
  );
}
