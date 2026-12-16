"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  History,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { adminEnv } from "@/config/env";
import type {
  AdminShipmentDetail,
  AdminTrackingHistoryEntry,
  ShipmentStatus,
} from "@/types/shipment";

export interface StatusUpdateConfirmationModalProps {
  isOpen: boolean;
  trackingNumber: string;
  previousStatus: ShipmentStatus;
  newStatus: ShipmentStatus;
  location: string;
  description: string;
  isTerminalCorrection?: boolean;
  isSubmitting: boolean;
  onConfirm: () => void;
  onGoBack: () => void;
}

export function StatusUpdateConfirmationModal({
  isOpen,
  trackingNumber,
  previousStatus,
  newStatus,
  location,
  description,
  isTerminalCorrection = false,
  isSubmitting,
  onConfirm,
  onGoBack,
}: StatusUpdateConfirmationModalProps) {
  const isTerminalTarget =
    newStatus === "DELIVERED" ||
    newStatus === "RETURNED" ||
    newStatus === "CANCELLED";

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 px-4 py-6 backdrop-blur-xs"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-status-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg rounded-3xl border border-border-subtle bg-white p-6 shadow-[0_24px_60px_rgba(20,21,24,0.2)] sm:p-8"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="confirm-status-title"
                  className="text-lg font-bold text-charcoal"
                >
                  Confirm Status Update
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Review this milestone before saving permanently to PostgreSQL.
                </p>
              </div>
            </div>

            {isTerminalTarget || isTerminalCorrection ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                {isTerminalCorrection
                  ? "Terminal status correction will append an auditable correction event while preserving the original history."
                  : "This marks the shipment as a terminal status. Subsequent changes will require an explicit correction reason."}
              </div>
            ) : null}

            <div className="mt-5 space-y-3 rounded-2xl border border-border-subtle bg-canvas p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Tracking Number</span>
                <span className="font-mono font-bold text-charcoal">
                  {trackingNumber}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                <span className="text-zinc-500">Status Transition</span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={previousStatus} />
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                  <StatusBadge status={newStatus} />
                </div>
              </div>

              <div className="flex items-start justify-between gap-4 border-t border-border-subtle pt-3">
                <span className="shrink-0 text-zinc-500">Current Location</span>
                <span className="text-right font-semibold text-charcoal">
                  {location}
                </span>
              </div>

              <div className="border-t border-border-subtle pt-3">
                <p className="text-zinc-500">Public Tracking Description</p>
                <p className="mt-1 rounded-xl border border-border-subtle bg-white p-3 text-charcoal">
                  {description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={isSubmitting}
                onClick={onGoBack}
              >
                Go Back
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={isSubmitting}
                onClick={onConfirm}
              >
                {isSubmitting ? "Saving Update..." : "Confirm Update"}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export interface StatusUpdateSuccessModalProps {
  shipment: AdminShipmentDetail | null;
  trackingEvent: AdminTrackingHistoryEntry | null;
  onClose: () => void;
}

export function StatusUpdateSuccessModal({
  shipment,
  trackingEvent,
  onClose,
}: StatusUpdateSuccessModalProps) {
  const [copied, setCopied] = useState(false);

  if (!shipment || !trackingEvent) return null;

  const customerTrackUrl = `${adminEnv.customerBaseUrl}/track/${encodeURIComponent(
    shipment.trackingNumber
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shipment.trackingNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 px-4 py-6 backdrop-blur-xs"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-updated-title"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-lg rounded-3xl border border-border-subtle bg-white p-6 shadow-[0_24px_64px_rgba(20,21,24,0.2)] sm:p-8"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <h2
              id="status-updated-title"
              className="mt-4 text-xl font-bold tracking-tight text-charcoal"
            >
              Shipment status updated successfully.
            </h2>
            <p className="mt-1 font-mono text-sm font-semibold text-zinc-600">
              {shipment.trackingNumber}
            </p>
          </div>

          <div className="mt-5 space-y-3 rounded-2xl border border-border-subtle bg-canvas p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-zinc-500">Status Transition</span>
              <div className="flex items-center gap-2">
                {trackingEvent.previousStatus ? (
                  <>
                    <StatusBadge status={trackingEvent.previousStatus} />
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                  </>
                ) : null}
                <StatusBadge status={trackingEvent.status} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-border-subtle pt-3">
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                Updated Location
              </span>
              <span className="font-semibold text-charcoal">
                {trackingEvent.location}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-border-subtle pt-3">
              <span className="text-zinc-500">Updated Date &amp; Time (IST)</span>
              <span className="font-mono font-semibold text-charcoal">
                {trackingEvent.eventDate} · {trackingEvent.eventTime}
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <Link
              href={`/shipments/${encodeURIComponent(shipment.id)}`}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-charcoal px-4 text-sm font-medium text-white transition-colors hover:bg-charcoal-soft"
            >
              <Eye className="h-4 w-4 text-accent" />
              View Shipment
            </Link>

            <Link
              href={`/shipments/${encodeURIComponent(shipment.id)}#tracking-history`}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
            >
              <History className="h-4 w-4 text-accent" />
              View Tracking History
            </Link>

            <a
              href={customerTrackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <ExternalLink className="h-4 w-4" />
              Open Customer Tracking Page
            </a>

            <Button
              type="button"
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
          </div>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer text-xs font-medium text-zinc-500 hover:text-charcoal"
            >
              Stay on this page
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
