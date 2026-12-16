"use client";

import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  Package,
  PackageCheck,
  Truck,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import type { DashboardStats } from "@/types/shipment";

export interface StatsGridProps {
  stats: DashboardStats | null;
  isLoading: boolean;
}

export function StatsGrid({ stats, isLoading }: StatsGridProps) {
  const primaryCards = [
    {
      title: "Total Shipments",
      value: stats?.totalShipments ?? 0,
      indicator: "Active ledger",
      icon: Package,
      accentBg: "bg-charcoal text-white",
    },
    {
      title: "Booked",
      value: stats?.bookedShipments ?? 0,
      indicator: "Awaiting pickup",
      icon: BookmarkCheck,
      accentBg: "bg-zinc-100 text-charcoal",
    },
    {
      title: "In Transit",
      value: stats?.inTransitShipments ?? 0,
      indicator: "Line-haul corridor",
      icon: Truck,
      accentBg: "bg-sky-50 text-sky-700",
    },
    {
      title: "Out for Delivery",
      value: stats?.outForDeliveryShipments ?? 0,
      indicator: "Final mile",
      icon: PackageCheck,
      accentBg: "bg-accent-soft text-accent",
    },
    {
      title: "Delivered",
      value: stats?.deliveredShipments ?? 0,
      indicator: "Completed",
      icon: CheckCircle2,
      accentBg: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Delivery Failed",
      value: stats?.failedDeliveries ?? 0,
      indicator: "Needs attention",
      icon: AlertTriangle,
      accentBg: "bg-red-50 text-red-600",
    },
  ];

  const secondaryCounts = [
    { label: "Picked Up", value: stats?.pickedUpShipments ?? 0 },
    { label: "Arrived at Hub", value: stats?.arrivedAtHubShipments ?? 0 },
    { label: "On Hold", value: stats?.onHoldShipments ?? 0 },
    { label: "Returned", value: stats?.returnedShipments ?? 0 },
    { label: "Cancelled", value: stats?.cancelledShipments ?? 0 },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {primaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <FadeIn key={card.title} delay={idx * 0.03} className="h-full">
              <Card className="flex h-full flex-col justify-between p-5 transition-colors hover:border-border-strong">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-500">
                    {card.title}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.accentBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-4">
                  {isLoading ? (
                    <div className="h-8 w-16 animate-pulse rounded-lg bg-zinc-200/70" />
                  ) : (
                    <p className="tabular-nums text-2xl font-bold tracking-tight text-charcoal">
                      {card.value.toLocaleString()}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] font-medium text-zinc-400">
                    {card.indicator}
                  </p>
                </div>
              </Card>
            </FadeIn>
          );
        })}
      </div>

      {/* Compact Secondary Status Summary */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border-subtle bg-white px-4 py-3 text-xs">
        <span className="mr-2 font-semibold uppercase tracking-wider text-zinc-400">
          Other Statuses:
        </span>
        {secondaryCounts.map((item) => (
          <span
            key={item.label}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas px-3 py-1 font-medium text-zinc-600"
          >
            <span>{item.label}:</span>
            <strong className="font-mono text-charcoal">
              {isLoading ? "—" : item.value}
            </strong>
          </span>
        ))}
      </div>
    </div>
  );
}
