"use client";

import Link from "next/link";
import { Activity, ArrowUpRight, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { RecentActivityItem } from "@/types/shipment";

export interface RecentActivityCardProps {
  items: RecentActivityItem[];
  isLoading: boolean;
}

export function RecentActivityCard({
  items,
  isLoading,
}: RecentActivityCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-charcoal">
                Recent Tracking Activity
              </h2>
              <p className="text-xs text-zinc-500">
                Latest PostgreSQL status updates
              </p>
            </div>
          </div>

          <Link
            href="/tracking-history"
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-accent"
          >
            All Logs
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-zinc-100"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-canvas p-6 text-center text-xs text-zinc-500">
            No status activity recorded yet.
          </div>
        ) : (
          <ul className="space-y-2.5">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/shipments/${encodeURIComponent(item.shipmentId)}`}
                  className="block rounded-xl border border-border-subtle bg-canvas p-3 transition-colors hover:border-accent/40 hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-charcoal">
                      {item.trackingNumber}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-600">{item.summary}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-400">
                    <span>By {item.updatedByAdminName}</span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3" />
                      {item.eventDate} · {item.eventTime}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
