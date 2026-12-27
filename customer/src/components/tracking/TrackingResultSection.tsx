"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Truck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  SHIPMENT_STATUS_LABELS,
  TERMINAL_STATUSES,
  type PublicShipment,
} from "@/types/shipment";

export interface TrackingResultSectionProps {
  shipment: PublicShipment | null;
  error: {
    message: string;
    code?: string;
    queriedId?: string;
  } | null;
  onReset?: () => void;
  onRetry?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  lastSyncedAt?: string | null;
  refreshWarning?: string | null;
  showFullPageLink?: boolean;
}

function formatDateDisplay(raw?: string | null): string {
  if (!raw) return "Pending schedule";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function formatIstDateTime(raw?: string | null): string {
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(parsed);
}

export function TrackingResultSection({
  shipment,
  error,
  onReset,
  onRetry,
  onRefresh,
  isRefreshing = false,
  lastSyncedAt = null,
  refreshWarning = null,
  showFullPageLink = true,
}: TrackingResultSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!shipment && !error) {
    return null;
  }

  const latestEvent =
    shipment && shipment.trackingHistory.length > 0
      ? shipment.trackingHistory[shipment.trackingHistory.length - 1]
      : null;

  const latestLocation =
    shipment?.currentLocation || latestEvent?.location || shipment?.origin;

  const isTerminal = shipment
    ? TERMINAL_STATUSES.has(shipment.currentStatus)
    : false;

  return (
    <motion.section
      id="tracking-result"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 lg:px-8"
    >
      {error ? (
        <Card className="rounded-3xl border-red-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(20,21,24,0.05)] sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-charcoal">
                    Shipment Not Found
                  </h2>
                  {error.queriedId ? (
                    <span className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-xs font-medium text-zinc-700">
                      {error.queriedId}
                    </span>
                  ) : null}
                </div>
                <p className="max-w-2xl text-sm leading-relaxed text-zinc-600">
                  {error.message}
                </p>
                <p className="text-xs text-zinc-400">
                  Verify your tracking number (e.g.{" "}
                  <span className="font-mono">TRK-2612-8K4M9P2X</span>) without
                  extra spaces.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {onRetry ? (
                <Button variant="outline" size="sm" onClick={onRetry}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry
                </Button>
              ) : null}
              {onReset ? (
                <Button variant="ghost" size="sm" onClick={onReset}>
                  <X className="h-4 w-4" />
                  Clear
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      ) : shipment ? (
        <Card className="overflow-hidden rounded-3xl border-black/[0.06] bg-white p-0 shadow-[0_18px_45px_rgba(20,21,24,0.06)]">
          {/* Top Summary Header */}
          <div className="flex flex-col gap-4 border-b border-border-subtle bg-[#FAF9F7] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                  Tracking Number
                </span>
                <span className="break-all tabular-nums font-mono text-base font-bold text-charcoal">
                  {shipment.trackingNumber}
                </span>
                <motion.div
                  key={shipment.currentStatus}
                  initial={prefersReducedMotion ? false : { scale: 0.94, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.22 }}
                >
                  <StatusBadge status={shipment.currentStatus} />
                </motion.div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1 font-medium text-charcoal">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  Latest Location: {latestLocation}
                </span>
                <span>
                  Last updated {formatIstDateTime(shipment.updatedAt)} IST
                </span>
                {lastSyncedAt ? (
                  <span className="text-zinc-400">
                    · Checked {lastSyncedAt}
                    {!isTerminal ? " (auto-refreshes every 15s)" : ""}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onRefresh ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRefresh}
                  disabled={isRefreshing}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      isRefreshing ? "animate-spin text-accent" : ""
                    }`}
                  />
                  {isRefreshing ? "Refreshing..." : "Refresh Tracking"}
                </Button>
              ) : null}
              {showFullPageLink ? (
                <Link
                  href={`/track/${encodeURIComponent(shipment.trackingNumber)}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-white px-3.5 text-xs font-semibold text-charcoal transition-colors hover:bg-surface-muted"
                >
                  Full Tracking Page
                  <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
                </Link>
              ) : null}
              {onReset ? (
                <Button variant="outline" size="sm" onClick={onReset}>
                  <X className="h-3.5 w-3.5" />
                  Close
                </Button>
              ) : null}
            </div>
          </div>

          {refreshWarning ? (
            <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-xs font-medium text-amber-800 sm:px-8">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{refreshWarning}</span>
            </div>
          ) : null}

          {/* Origin -> Destination Route Highlight */}
          <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle bg-white px-6 py-3.5 text-xs sm:px-8">
            <span className="font-semibold text-charcoal break-words">
              {shipment.origin}
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            <span className="font-semibold text-charcoal break-words">
              {shipment.destination}
            </span>
          </div>

          {/* Shipment Journey Grid */}
          <div className="grid gap-6 border-b border-border-subtle px-6 py-6 sm:grid-cols-2 lg:grid-cols-5 sm:px-8">
            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                Origin
              </span>
              <p className="text-sm font-semibold text-charcoal">
                {shipment.origin}
              </p>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Truck className="h-3.5 w-3.5 text-accent" />
                Destination
              </span>
              <p className="text-sm font-semibold text-charcoal">
                {shipment.destination}
              </p>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                Booking Date
              </span>
              <p className="text-sm font-semibold text-charcoal">
                {formatDateDisplay(shipment.bookingDate)}
              </p>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                Expected Delivery
              </span>
              <p className="text-sm font-semibold text-charcoal">
                {formatDateDisplay(shipment.expectedDeliveryDate)}
              </p>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Package className="h-3.5 w-3.5 text-zinc-500" />
                Service Type
              </span>
              <p className="text-sm font-semibold text-charcoal">
                {shipment.shipmentType}
              </p>
            </div>
          </div>

          {/* Vertical Tracking Timeline (Actual Database Events Only) */}
          <div className="px-6 py-6 sm:px-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
                Tracking Timeline
              </h3>
              <span className="text-xs text-zinc-500">
                {shipment.trackingHistory.length} recorded{" "}
                {shipment.trackingHistory.length === 1 ? "event" : "events"}
              </span>
            </div>

            {shipment.trackingHistory.length > 0 ? (
              <ol className="relative space-y-5 border-l-2 border-zinc-200 pl-6">
                {shipment.trackingHistory.map((entry, idx) => {
                  const isLatest =
                    idx === shipment.trackingHistory.length - 1;

                  return (
                    <li key={entry.id} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[31px] top-4 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                          isLatest ? "bg-accent text-white" : "bg-charcoal text-white"
                        }`}
                      >
                        {!isLatest ? <Check className="h-2.5 w-2.5" /> : null}
                      </span>

                      <div
                        className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-start sm:justify-between ${
                          isLatest
                            ? "border-[#00A0E3]/25 bg-accent-soft/45"
                            : "border-zinc-200/80 bg-[#FAF9F7]"
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-charcoal">
                              {SHIPMENT_STATUS_LABELS[entry.status]}
                            </span>
                            {isLatest ? (
                              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                                Current Status
                              </span>
                            ) : (
                              <span className="rounded-full bg-zinc-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                                Completed
                              </span>
                            )}
                            <span className="text-xs text-zinc-400">·</span>
                            <span className="break-words text-xs font-medium text-zinc-700">
                              {entry.location}
                            </span>
                          </div>
                          <p className="break-words text-sm text-zinc-600">
                            {entry.description}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-3 tabular-nums text-xs font-medium text-zinc-500 sm:text-right">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                            {entry.eventDate}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Clock className="h-3.5 w-3.5 text-zinc-400" />
                            {entry.eventTime}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="rounded-2xl border border-dashed border-zinc-200 bg-[#FAF9F7] p-6 text-center text-sm text-zinc-500">
                Shipment booked. Verified milestone updates will appear here as
                your parcel moves through dispatch hubs.
              </div>
            )}
          </div>
        </Card>
      ) : null}
    </motion.section>
  );
}
