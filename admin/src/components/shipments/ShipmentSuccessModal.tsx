"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Plus,
  Printer,
} from "lucide-react";
import { useCompany } from "@/components/providers/CompanyProvider";
import { Button } from "@/components/ui/Button";
import { downloadShipmentReceiptPdf } from "@/lib/api/receipts";
import { triggerBlobDownload } from "@/lib/download";
import type { AdminShipmentDetail } from "@/types/shipment";

export interface ShipmentSuccessModalProps {
  shipment: AdminShipmentDetail | null;
  onCreateAnother: () => void;
}

function formatDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ShipmentSuccessModal({
  shipment,
  onCreateAnother,
}: ShipmentSuccessModalProps) {
  const { company } = useCompany();
  const [copied, setCopied] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!shipment) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [shipment]);

  if (!shipment) return null;

  const customerTrackUrl = `${company.customerTrackingUrl.replace(
    /\/+$/,
    ""
  )}/track/${encodeURIComponent(shipment.trackingNumber)}`;

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const { blob, filename } = await downloadShipmentReceiptPdf(
        shipment.id,
        "a4"
      );
      triggerBlobDownload(blob, filename);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shipment.trackingNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback selection copy
      const el = document.createElement("textarea");
      el.value = shipment.trackingNumber;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 px-4 py-8 backdrop-blur-xs"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shipment-created-title"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-[0_24px_64px_rgba(20,21,24,0.2)] sm:p-8"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <h2
              id="shipment-created-title"
              className="mt-4 text-xl font-bold tracking-tight text-charcoal"
            >
              Shipment Created Successfully
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Saved to PostgreSQL with initial <span className="font-semibold text-charcoal">BOOKED</span> tracking history.
            </p>
          </div>

          {/* Generated Tracking Number Card */}
          <div className="mt-6 rounded-2xl border border-orange-200 bg-accent-soft/60 p-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Generated Tracking Number
            </p>
            <p className="mt-1 font-mono text-xl font-bold tracking-wide text-charcoal">
              {shipment.trackingNumber}
            </p>
          </div>

          {/* Route & Booking Summary */}
          <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl border border-border-subtle bg-canvas p-4 text-xs">
            <div>
              <p className="text-zinc-400">Booking Date</p>
              <p className="mt-0.5 font-semibold text-charcoal">
                {formatDate(shipment.bookingDate)}
              </p>
            </div>
            <div>
              <p className="text-zinc-400">Origin</p>
              <p className="mt-0.5 truncate font-semibold text-charcoal">
                {shipment.origin}
              </p>
            </div>
            <div>
              <p className="text-zinc-400">Destination</p>
              <p className="mt-0.5 truncate font-semibold text-charcoal">
                {shipment.destination}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <Button
              variant="outline"
              size="md"
              onClick={() => void handleCopy()}
              className="w-full"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Tracking Number
                </>
              )}
            </Button>

            <Link
              href={`/shipments/${encodeURIComponent(shipment.id)}`}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-charcoal px-4 text-sm font-medium text-white transition-colors hover:bg-charcoal-soft"
            >
              <Eye className="h-4 w-4 text-accent" />
              View Shipment
            </Link>

            <Link
              href={`/shipments/${encodeURIComponent(shipment.id)}/receipt`}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:border-accent hover:text-accent"
            >
              <Printer className="h-4 w-4 text-accent" />
              View / Print AWB Receipt
            </Link>

            <Button
              variant="outline"
              size="md"
              disabled={isDownloadingPdf}
              onClick={() => void handleDownloadPdf()}
              className="w-full"
            >
              <Download className="h-4 w-4 text-accent" />
              {isDownloadingPdf ? "Generating PDF..." : "Download AWB PDF"}
            </Button>

            <Button
              variant="primary"
              size="md"
              onClick={onCreateAnother}
              className="w-full"
            >
              <Plus className="h-4 w-4" />
              Create Another Shipment
            </Button>

            <a
              href={customerTrackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
            >
              <ExternalLink className="h-4 w-4 text-accent" />
              Open Customer Tracking Page
            </a>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
