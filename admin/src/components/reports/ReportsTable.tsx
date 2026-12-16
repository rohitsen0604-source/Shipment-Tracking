"use client";

import Link from "next/link";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  PackageOpen,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ReportFilterParams, ReportShipmentRow } from "@/types/reports";

function formatDate(raw: string | null): string {
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export interface ReportsTableProps {
  items: ReportShipmentRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sortBy: NonNullable<ReportFilterParams["sortBy"]>;
  sortOrder: "asc" | "desc";
  isLoading: boolean;
  downloadingId: string | null;
  onSortChange: (col: NonNullable<ReportFilterParams["sortBy"]>) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onDownloadReceiptPdf: (shipmentId: string) => void;
}

export function ReportsTable({
  items,
  total,
  page,
  limit,
  totalPages,
  sortBy,
  sortOrder,
  isLoading,
  downloadingId,
  onSortChange,
  onPageChange,
  onLimitChange,
  onDownloadReceiptPdf,
}: ReportsTableProps) {
  const renderSortButton = (
    col: NonNullable<ReportFilterParams["sortBy"]>,
    label: string
  ) => (
    <button
      type="button"
      onClick={() => onSortChange(col)}
      className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-zinc-500 hover:text-charcoal"
    >
      {label}
      <ArrowDownUp
        className={`h-3 w-3 ${sortBy === col ? "text-accent" : "text-zinc-400"}`}
      />
      {sortBy === col ? (
        <span className="text-[10px] text-accent">
          {sortOrder === "asc" ? "↑" : "↓"}
        </span>
      ) : null}
    </button>
  );

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-6 py-4">
        <div>
          <h3 className="text-sm font-semibold text-charcoal">
            Detailed Shipment Report
          </h3>
          <p className="text-xs text-zinc-500">
            Showing {items.length} of {total} matching shipments from PostgreSQL
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500 print:hidden">
          <label htmlFor="report-page-size">Rows per page</label>
          <select
            id="report-page-size"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="rounded-lg border border-border-subtle bg-white px-2 py-1 text-xs font-medium text-charcoal outline-none focus:border-accent"
          >
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-11 animate-pulse rounded-xl bg-surface-muted"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-zinc-400">
            <PackageOpen className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-charcoal">
            No matching shipments found
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Adjust the date range, status, or route filters and apply again.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Report Cards */}
          <div className="divide-y divide-border-subtle md:hidden">
            {items.map((row) => (
              <div key={row.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/shipments/${encodeURIComponent(row.id)}`}
                      className="break-all tabular-nums font-mono text-sm font-bold text-charcoal hover:text-accent"
                    >
                      {row.trackingNumber}
                    </Link>
                    <p className="mt-0.5 text-xs font-medium text-zinc-700">
                      {row.senderName} &rarr; {row.receiverName}
                    </p>
                  </div>
                  <StatusBadge status={row.currentStatus} />
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-3 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-zinc-400">
                      Route
                    </p>
                    <p className="mt-0.5 truncate font-medium text-charcoal">
                      {row.origin} &rarr; {row.destination}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-zinc-400">
                      Booked · Expected
                    </p>
                    <p className="mt-0.5 tabular-nums font-medium text-charcoal">
                      {formatDate(row.bookingDate)} · {formatDate(row.expectedDeliveryDate)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <Link
                    href={`/shipments/${encodeURIComponent(row.id)}`}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border border-border-subtle bg-white px-3 text-xs font-semibold text-charcoal"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </Link>
                  <Link
                    href={`/shipments/${encodeURIComponent(row.id)}/receipt`}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border border-border-subtle bg-white px-3 text-xs font-semibold text-charcoal"
                  >
                    <Printer className="h-3.5 w-3.5 text-accent" />
                    AWB
                  </Link>
                  <button
                    type="button"
                    disabled={downloadingId === row.id}
                    onClick={() => onDownloadReceiptPdf(row.id)}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl bg-charcoal px-3 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[1040px] text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-canvas text-[11px]">
                <th className="px-4 py-3">
                  {renderSortButton("trackingNumber", "Tracking ID")}
                </th>
                <th className="px-4 py-3">
                  {renderSortButton("bookingDate", "Booked")}
                </th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-zinc-500">
                  Sender
                </th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-zinc-500">
                  Receiver
                </th>
                <th className="px-4 py-3">
                  {renderSortButton("origin", "Origin")}
                </th>
                <th className="px-4 py-3">
                  {renderSortButton("destination", "Destination")}
                </th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-zinc-500">
                  Service
                </th>
                <th className="px-4 py-3">
                  {renderSortButton("currentStatus", "Status")}
                </th>
                <th className="px-4 py-3">
                  {renderSortButton("expectedDeliveryDate", "Expected")}
                </th>
                <th className="px-4 py-3">
                  {renderSortButton("deliveredAt", "Delivered")}
                </th>
                <th className="px-4 py-3">
                  {renderSortButton("updatedAt", "Updated")}
                </th>
                <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider text-zinc-500 print:hidden">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {items.map((row) => (
                <tr key={row.id} className="hover:bg-canvas/50">
                  <td className="px-4 py-3 font-mono font-semibold text-charcoal">
                    <Link
                      href={`/shipments/${encodeURIComponent(row.id)}`}
                      className="hover:text-accent hover:underline"
                    >
                      {row.trackingNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-zinc-600">
                    {formatDate(row.bookingDate)}
                  </td>
                  <td className="px-4 py-3 font-medium text-charcoal">
                    {row.senderName}
                  </td>
                  <td className="px-4 py-3 font-medium text-charcoal">
                    {row.receiverName}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{row.origin}</td>
                  <td className="px-4 py-3 text-zinc-600">{row.destination}</td>
                  <td className="px-4 py-3 text-zinc-600">{row.shipmentType}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={row.currentStatus} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-zinc-600">
                    {formatDate(row.expectedDeliveryDate)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-zinc-600">
                    {formatDate(row.deliveredAt)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-zinc-500">
                    {formatDate(row.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right print:hidden">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/shipments/${encodeURIComponent(row.id)}`}
                        title="View shipment details"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-[11px] font-semibold text-charcoal hover:border-charcoal"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Link>
                      <Link
                        href={`/shipments/${encodeURIComponent(row.id)}/receipt`}
                        title="Open printable AWB receipt"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-[11px] font-semibold text-charcoal hover:border-accent hover:text-accent"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        AWB
                      </Link>
                      <button
                        type="button"
                        disabled={downloadingId === row.id}
                        onClick={() => onDownloadReceiptPdf(row.id)}
                        title="Download AWB PDF"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-[11px] font-semibold text-charcoal hover:border-accent hover:text-accent disabled:opacity-50"
                      >
                        {downloadingId === row.id ? (
                          <FileText className="h-3.5 w-3.5 animate-pulse" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* Pagination Footer */}
      {total > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-6 py-4 text-xs text-zinc-500 print:hidden">
          <span>
            Page <span className="font-semibold text-charcoal">{page}</span> of{" "}
            <span className="font-semibold text-charcoal">{totalPages}</span>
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
      ) : null}
    </Card>
  );
}
