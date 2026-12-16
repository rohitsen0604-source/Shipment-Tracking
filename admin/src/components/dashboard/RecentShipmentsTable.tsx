"use client";

import Link from "next/link";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  History,
  Package,
  Printer,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  ALL_SHIPMENT_STATUSES,
  SHIPMENT_STATUS_LABELS,
  type AdminShipmentItem,
  type ShipmentStatus,
} from "@/types/shipment";

export type ShipmentSortField =
  | "bookingDate"
  | "updatedAt"
  | "trackingNumber"
  | "currentStatus"
  | "expectedDeliveryDate";

export interface RecentShipmentsTableProps {
  title?: string;
  items: AdminShipmentItem[];
  isLoading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: ShipmentStatus | "ALL";
  onStatusFilterChange: (status: ShipmentStatus | "ALL") => void;
  bookingDateFilter?: string;
  onBookingDateFilterChange?: (date: string) => void;
  sortBy: ShipmentSortField;
  sortOrder: "asc" | "desc";
  onToggleSort: (col: ShipmentSortField) => void;
  page: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (nextPage: number) => void;
  onQuickUpdate?: (shipment: AdminShipmentItem) => void;
}

function formatDate(raw?: string | null): string {
  if (!raw) return "—";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function RecentShipmentsTable({
  title = "Shipments",
  items,
  isLoading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  bookingDateFilter = "",
  onBookingDateFilterChange,
  sortBy,
  sortOrder,
  onToggleSort,
  page,
  totalPages,
  totalCount,
  onPageChange,
  onQuickUpdate,
}: RecentShipmentsTableProps) {
  return (
    <Card padded={false} className="overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border-subtle px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-charcoal">{title}</h2>
          <p className="text-xs text-zinc-500">
            {totalCount} {totalCount === 1 ? "consignment" : "consignments"} in
            PostgreSQL
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-border-subtle bg-canvas px-3 py-2 sm:flex-initial">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tracking, sender, receiver..."
              className="w-full bg-transparent text-xs text-charcoal placeholder:text-zinc-400 focus:outline-none sm:w-52"
            />
          </div>

          <select
            aria-label="Filter by shipment status"
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(e.target.value as ShipmentStatus | "ALL")
            }
            className="h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-charcoal focus:border-accent focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {ALL_SHIPMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {SHIPMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>

          {onBookingDateFilterChange ? (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                aria-label="Filter by booking date"
                value={bookingDateFilter}
                onChange={(e) => onBookingDateFilterChange(e.target.value)}
                className="h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-charcoal focus:border-accent focus:outline-none"
              />
              {bookingDateFilter ? (
                <button
                  type="button"
                  aria-label="Clear booking date filter"
                  onClick={() => onBookingDateFilterChange("")}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface text-zinc-500 hover:bg-surface-muted hover:text-charcoal"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Loading Skeleton / Table / Empty State */}
      {isLoading ? (
        <>
          <div className="space-y-3 p-4 md:hidden">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 animate-pulse rounded-2xl border border-border-subtle bg-canvas"
              />
            ))}
          </div>
          <div className="hidden divide-y divide-border-subtle px-6 py-4 md:block">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="h-4 w-36 animate-pulse rounded bg-zinc-200/80" />
                <div className="h-4 w-28 animate-pulse rounded bg-zinc-200/60" />
                <div className="h-4 w-28 animate-pulse rounded bg-zinc-200/60" />
                <div className="h-6 w-24 animate-pulse rounded-full bg-zinc-200/80" />
                <div className="h-4 w-20 animate-pulse rounded bg-zinc-200/60" />
              </div>
            ))}
          </div>
        </>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-zinc-400">
            <Package className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-charcoal">
            No shipments match your current filters
          </h3>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Adjust your search or filters, or create a new shipment in
            PostgreSQL.
          </p>
          <Link
            href="/shipments/create"
            className="mt-4 inline-flex h-9 items-center rounded-xl bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            + Create Shipment
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Shipment Cards */}
          <div className="divide-y divide-border-subtle md:hidden">
            {items.map((shipment) => (
              <div key={shipment.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/shipments/${encodeURIComponent(shipment.id)}`}
                      className="break-all tabular-nums font-mono text-sm font-bold text-charcoal hover:text-accent"
                    >
                      {shipment.trackingNumber}
                    </Link>
                    <p className="mt-0.5 text-xs font-medium text-zinc-700">
                      To: {shipment.receiverName}
                    </p>
                  </div>
                  <StatusBadge status={shipment.currentStatus} />
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase text-zinc-400">
                      Origin &rarr; Destination
                    </p>
                    <p className="mt-0.5 truncate font-medium text-charcoal">
                      {shipment.origin} &rarr; {shipment.destination}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-zinc-400">
                      Booked
                    </p>
                    <p className="mt-0.5 tabular-nums font-medium text-charcoal">
                      {formatDate(shipment.bookingDate)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {onQuickUpdate ? (
                    <button
                      type="button"
                      onClick={() => onQuickUpdate(shipment)}
                      className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-accent-soft px-3 text-xs font-semibold text-accent hover:bg-accent hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Update
                    </button>
                  ) : (
                    <Link
                      href={`/shipments/${encodeURIComponent(shipment.id)}/update-status`}
                      className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent-soft px-3 text-xs font-semibold text-accent hover:bg-accent hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Update
                    </Link>
                  )}
                  <Link
                    href={`/shipments/${encodeURIComponent(shipment.id)}`}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-semibold text-charcoal"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </Link>
                  <Link
                    href={`/shipments/${encodeURIComponent(shipment.id)}/receipt`}
                    aria-label="AWB Receipt"
                    className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-zinc-600"
                  >
                    <Printer className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Data Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[980px] text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <th className="px-6 py-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleSort("trackingNumber")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-charcoal"
                  >
                    Tracking Number
                    <ArrowUpDown
                      className={`h-3 w-3 ${
                        sortBy === "trackingNumber" ? "text-accent" : ""
                      }`}
                    />
                  </button>
                </th>
                <th className="px-4 py-3.5">Sender</th>
                <th className="px-4 py-3.5">Receiver</th>
                <th className="px-4 py-3.5">Origin</th>
                <th className="px-4 py-3.5">Destination</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleSort("currentStatus")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-charcoal"
                  >
                    Status
                    <ArrowUpDown
                      className={`h-3 w-3 ${
                        sortBy === "currentStatus" ? "text-accent" : ""
                      }`}
                    />
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleSort("bookingDate")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-charcoal"
                  >
                    Booking Date
                    <ArrowUpDown
                      className={`h-3 w-3 ${
                        sortBy === "bookingDate" ? "text-accent" : ""
                      }`}
                    />
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleSort("expectedDeliveryDate")}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-charcoal"
                  >
                    Expected Delivery
                    <ArrowUpDown
                      className={`h-3 w-3 ${
                        sortBy === "expectedDeliveryDate" ? "text-accent" : ""
                      }`}
                    />
                  </button>
                </th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {items.map((shipment) => (
                <tr
                  key={shipment.id}
                  className="transition-colors hover:bg-canvas/70"
                >
                  <td className="px-6 py-4 font-mono font-semibold text-charcoal">
                    <Link
                      href={`/shipments/${encodeURIComponent(shipment.id)}`}
                      className="hover:text-accent hover:underline"
                    >
                      {shipment.trackingNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-4 font-medium text-charcoal">
                    {shipment.senderName}
                  </td>
                  <td className="px-4 py-4 font-medium text-charcoal">
                    {shipment.receiverName}
                  </td>
                  <td className="px-4 py-4 text-zinc-600">{shipment.origin}</td>
                  <td className="px-4 py-4 text-zinc-600">
                    {shipment.destination}
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={shipment.currentStatus} />
                  </td>
                  <td className="px-4 py-4 text-zinc-600">
                    {formatDate(shipment.bookingDate)}
                  </td>
                  <td className="px-4 py-4 text-zinc-600">
                    {formatDate(shipment.expectedDeliveryDate)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {onQuickUpdate ? (
                        <button
                          type="button"
                          onClick={() => onQuickUpdate(shipment)}
                          title="Quick status update"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent-soft px-2.5 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Update
                        </button>
                      ) : (
                        <Link
                          href={`/shipments/${encodeURIComponent(
                            shipment.id
                          )}/update-status`}
                          title="Update shipment status"
                          className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2.5 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Update
                        </Link>
                      )}
                      <Link
                        href={`/shipments/${encodeURIComponent(shipment.id)}`}
                        title="View shipment details"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-semibold text-charcoal transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                      <Link
                        href={`/shipments/${encodeURIComponent(shipment.id)}?edit=true`}
                        title="Edit shipment details"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-surface-muted hover:text-charcoal"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/shipments/${encodeURIComponent(shipment.id)}/receipt`}
                        title="View or print AWB receipt"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/shipments/${encodeURIComponent(shipment.id)}#tracking-history`}
                        title="Open tracking history"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-surface-muted hover:text-charcoal"
                      >
                        <History className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-canvas/40 px-6 py-3.5 text-xs text-zinc-500">
        <span>
          Page <strong className="text-charcoal">{page}</strong> of{" "}
          <strong className="text-charcoal">{totalPages}</strong> · Sorted{" "}
          <span className="font-mono">{sortBy}</span> ({sortOrder})
        </span>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || isLoading}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || isLoading}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
