"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  History,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ApiClientError } from "@/lib/api/client";
import {
  downloadTrackingHistoryCsv,
  fetchGlobalTrackingHistory,
} from "@/lib/api/tracking";
import { triggerBlobDownload } from "@/lib/download";
import {
  ALL_SHIPMENT_STATUSES,
  SHIPMENT_STATUS_LABELS,
  type GlobalTrackingHistoryItem,
  type ShipmentStatus,
} from "@/types/shipment";

export default function GlobalTrackingHistoryPage() {
  const router = useRouter();

  const [items, setItems] = useState<GlobalTrackingHistoryItem[]>([]);
  const [admins, setAdmins] = useState<
    Array<{ id: string; name: string; email: string }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | "ALL">(
    "ALL"
  );
  const [locationFilter, setLocationFilter] = useState("");
  const [adminFilter, setAdminFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isExporting, setIsExporting] = useState<"all" | "page" | null>(null);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetchGlobalTrackingHistory({
        search,
        status: statusFilter,
        location: locationFilter,
        adminId: adminFilter,
        startDate,
        endDate,
        sortOrder,
        page,
        limit: 15,
      });
      setItems(res.items);
      setAdmins(res.admins);
      setTotalPages(res.pagination.totalPages);
      setTotalCount(res.pagination.total);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        err instanceof Error ? err.message : "Unable to load tracking history."
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    adminFilter,
    endDate,
    locationFilter,
    page,
    router,
    search,
    sortOrder,
    startDate,
    statusFilter,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadHistory(), 180);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setLocationFilter("");
    setAdminFilter("");
    setStartDate("");
    setEndDate("");
    setSortOrder("desc");
    setPage(1);
  };

  const handleExportCsv = async (scope: "all" | "page") => {
    setIsExporting(scope);
    setError(null);
    try {
      const { blob, filename } = await downloadTrackingHistoryCsv({
        search,
        status: statusFilter,
        location: locationFilter,
        adminId: adminFilter,
        startDate,
        endDate,
        sortOrder,
        page,
        limit: 15,
        scope,
      });
      triggerBlobDownload(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to export tracking history."
      );
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <AdminLayout
      pageTitle="Tracking History"
      breadcrumb={["Admin", "Tracking History"]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-700">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadHistory()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : null}

        <Card padded={false} className="overflow-hidden">
          {/* Filter Bar */}
          <div className="space-y-3 border-b border-border-subtle px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-charcoal">
                  Global Tracking Audit Log
                </h2>
                <p className="text-xs text-zinc-500">
                  {totalCount} append-only milestone{" "}
                  {totalCount === 1 ? "event" : "events"} recorded in PostgreSQL
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isLoading || isExporting !== null}
                  onClick={() => void handleExportCsv("page")}
                >
                  <Download className="h-3.5 w-3.5" />
                  {isExporting === "page" ? "Exporting..." : "Export Page CSV"}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={isLoading || isExporting !== null}
                  onClick={() => void handleExportCsv("all")}
                >
                  <Download className="h-3.5 w-3.5" />
                  {isExporting === "all" ? "Exporting..." : "Export Filtered CSV"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                >
                  <X className="h-3.5 w-3.5" />
                  Reset Filters
                </Button>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
              <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas px-3 py-2">
                <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Tracking # or note..."
                  className="w-full bg-transparent text-xs text-charcoal placeholder:text-zinc-400 focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as ShipmentStatus | "ALL");
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-charcoal focus:border-accent focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                {ALL_SHIPMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {SHIPMENT_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>

              <input
                type="text"
                aria-label="Filter by location"
                value={locationFilter}
                onChange={(e) => {
                  setLocationFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Location..."
                className="h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs text-charcoal placeholder:text-zinc-400 focus:border-accent focus:outline-none"
              />

              <select
                aria-label="Filter by admin"
                value={adminFilter}
                onChange={(e) => {
                  setAdminFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-charcoal focus:border-accent focus:outline-none"
              >
                <option value="">All Admins</option>
                {admins.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  aria-label="Start date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-full rounded-xl border border-border-subtle bg-surface px-2.5 text-xs text-charcoal focus:border-accent focus:outline-none"
                />
                <input
                  type="date"
                  aria-label="End date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-full rounded-xl border border-border-subtle bg-surface px-2.5 text-xs text-charcoal focus:border-accent focus:outline-none"
                />
              </div>

              <select
                aria-label="Sort order"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value as "desc" | "asc");
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-charcoal focus:border-accent focus:outline-none"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="px-6 py-12 text-center text-xs text-zinc-500">
              Loading tracking history from PostgreSQL...
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-zinc-400">
                <History className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm font-semibold text-charcoal">
                No tracking history events match your filters
              </p>
            </div>
          ) : (
            <>
              {/* Mobile History Cards */}
              <div className="divide-y divide-border-subtle md:hidden">
                {items.map((item) => (
                  <div key={item.id} className="space-y-3 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link
                        href={`/shipments/${encodeURIComponent(item.shipmentId)}`}
                        className="break-all tabular-nums font-mono text-sm font-bold text-charcoal hover:text-accent"
                      >
                        {item.shipment.trackingNumber}
                      </Link>
                      <span className="tabular-nums font-mono text-[11px] text-zinc-500">
                        {item.eventDate} · {item.eventTime}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.previousStatus ? (
                        <>
                          <StatusBadge status={item.previousStatus} />
                          <span className="text-xs text-zinc-400">&rarr;</span>
                        </>
                      ) : null}
                      <StatusBadge status={item.status} />
                    </div>

                    <div className="rounded-xl bg-canvas p-3 text-xs">
                      <p className="font-semibold text-charcoal">
                        {item.location}
                      </p>
                      <p className="mt-1 break-words text-zinc-600">
                        {item.description}
                      </p>
                      <p className="mt-1.5 text-[11px] text-zinc-400">
                        Updated by {item.updatedByAdmin?.name ?? "System"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/shipments/${encodeURIComponent(item.shipmentId)}`}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-semibold text-charcoal"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Shipment
                      </Link>
                      <Link
                        href={`/shipments/${encodeURIComponent(item.shipmentId)}/update-status`}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-accent-soft px-3.5 text-xs font-semibold text-accent"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Update
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[1040px] text-left text-xs">
                <thead>
                  <tr className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="px-6 py-3.5">Tracking Number</th>
                    <th className="px-4 py-3.5">Previous Status</th>
                    <th className="px-4 py-3.5">Updated Status</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Public Description</th>
                    <th className="px-4 py-3.5">Updated By</th>
                    <th className="px-4 py-3.5">Event Date</th>
                    <th className="px-4 py-3.5">Event Time</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-canvas/70"
                    >
                      <td className="px-6 py-4 font-mono font-semibold text-charcoal">
                        <Link
                          href={`/shipments/${encodeURIComponent(
                            item.shipmentId
                          )}`}
                          className="hover:text-accent hover:underline"
                        >
                          {item.shipment.trackingNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        {item.previousStatus ? (
                          <StatusBadge status={item.previousStatus} />
                        ) : (
                          <span className="text-zinc-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-4 font-medium text-charcoal">
                        {item.location}
                      </td>
                      <td className="max-w-xs truncate px-4 py-4 text-zinc-600">
                        {item.description}
                      </td>
                      <td className="px-4 py-4 text-zinc-600">
                        {item.updatedByAdmin?.name ?? "System"}
                      </td>
                      <td className="px-4 py-4 font-mono text-zinc-600">
                        {item.eventDate}
                      </td>
                      <td className="px-4 py-4 font-mono text-zinc-600">
                        {item.eventTime}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/shipments/${encodeURIComponent(
                              item.shipmentId
                            )}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-semibold text-charcoal hover:border-accent/50 hover:text-accent"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Link
                            href={`/shipments/${encodeURIComponent(
                              item.shipmentId
                            )}/update-status`}
                            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-surface-muted hover:text-charcoal"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-canvas/40 px-6 py-3.5 text-xs text-zinc-500">
            <span>
              Page <strong className="text-charcoal">{page}</strong> of{" "}
              <strong className="text-charcoal">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isLoading}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isLoading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}
