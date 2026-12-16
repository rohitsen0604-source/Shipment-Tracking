import {
  AlertTriangle,
  Ban,
  BookmarkCheck,
  Building2,
  CheckCircle2,
  Navigation,
  PackageCheck,
  PauseCircle,
  RotateCcw,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  SHIPMENT_STATUS_LABELS,
  type ShipmentStatus,
} from "@/types/shipment";

const STATUS_STYLES: Record<ShipmentStatus, string> = {
  BOOKED: "border-zinc-200 bg-zinc-100 text-zinc-700",
  PICKED_UP: "border-indigo-200 bg-indigo-50 text-indigo-800",
  IN_TRANSIT: "border-sky-200 bg-sky-50 text-sky-800",
  ARRIVED_AT_HUB: "border-purple-200 bg-purple-50 text-purple-800",
  OUT_FOR_DELIVERY: "border-orange-300 bg-orange-50 text-orange-800",
  DELIVERED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  DELIVERY_FAILED: "border-red-200 bg-red-50 text-red-700",
  RETURNED: "border-amber-300 bg-amber-50 text-amber-800",
  ON_HOLD: "border-yellow-300 bg-yellow-50 text-yellow-800",
  CANCELLED: "border-zinc-300 bg-zinc-100 text-zinc-600",
};

const STATUS_ICONS: Record<ShipmentStatus, typeof BookmarkCheck> = {
  BOOKED: BookmarkCheck,
  PICKED_UP: PackageCheck,
  IN_TRANSIT: Truck,
  ARRIVED_AT_HUB: Building2,
  OUT_FOR_DELIVERY: Navigation,
  DELIVERED: CheckCircle2,
  DELIVERY_FAILED: AlertTriangle,
  RETURNED: RotateCcw,
  ON_HOLD: PauseCircle,
  CANCELLED: Ban,
};

export interface StatusBadgeProps {
  status: ShipmentStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const Icon = STATUS_ICONS[status] ?? BookmarkCheck;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        STATUS_STYLES[status],
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{SHIPMENT_STATUS_LABELS[status]}</span>
    </span>
  );
}
