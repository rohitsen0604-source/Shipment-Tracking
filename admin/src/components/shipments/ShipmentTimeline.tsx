"use client";

import {
  ArrowRight,
  Calendar,
  Clock,
  Lock,
  ShieldAlert,
  User,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { AdminTrackingHistoryEntry } from "@/types/shipment";

export interface ShipmentTimelineProps {
  events: AdminTrackingHistoryEntry[];
}

export function ShipmentTimeline({ events }: ShipmentTimelineProps) {
  if (events.length === 0) {
    return (
      <p className="text-xs text-zinc-500">
        No tracking history events recorded yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l-2 border-zinc-200 pl-6">
      {events.map((entry, idx) => {
        const isLatest = idx === events.length - 1;
        const isCorrection = entry.eventType === "CORRECTION";

        return (
          <li key={entry.id} className="relative">
            <span
              aria-hidden="true"
              className={`absolute -left-[31px] top-4 flex h-3.5 w-3.5 rounded-full ring-4 ring-white ${
                isLatest ? "bg-accent" : "bg-charcoal"
              }`}
            />

            <div
              className={`space-y-2.5 rounded-2xl border p-4 ${
                isLatest
                  ? "border-[#00A0E3]/25 bg-accent-soft/40"
                  : "border-border-subtle bg-canvas"
              }`}
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  {entry.previousStatus ? (
                    <>
                      <StatusBadge status={entry.previousStatus} />
                      <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                    </>
                  ) : null}
                  <StatusBadge status={entry.status} />

                  {isLatest ? (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                      Latest Event
                    </span>
                  ) : null}

                  {isCorrection ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      <ShieldAlert className="h-3 w-3" />
                      Correction
                    </span>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-3 text-xs font-medium text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {entry.eventDate}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5" />
                    {entry.eventTime} IST
                  </span>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <p className="font-semibold text-charcoal">{entry.location}</p>
                <p className="text-zinc-600">{entry.description}</p>
              </div>

              {entry.correctionReason ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
                  <strong>Correction Reason:</strong> {entry.correctionReason}
                </div>
              ) : null}

              {entry.internalRemarks ? (
                <div className="flex items-start gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[11px] text-zinc-700">
                  <Lock className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                  <span>
                    <strong>Internal Remarks:</strong> {entry.internalRemarks}
                  </span>
                </div>
              ) : null}

              <div className="flex items-center gap-1.5 pt-0.5 text-[11px] text-zinc-400">
                <User className="h-3 w-3" />
                <span>
                  Updated by{" "}
                  <strong className="text-zinc-600">
                    {entry.updatedByAdmin?.name ?? "System"}
                  </strong>
                  {entry.updatedByAdmin?.email
                    ? ` (${entry.updatedByAdmin.email})`
                    : ""}
                </span>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
