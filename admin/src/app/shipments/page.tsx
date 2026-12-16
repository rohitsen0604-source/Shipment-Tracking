"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  RecentShipmentsTable,
  type ShipmentSortField,
} from "@/components/dashboard/RecentShipmentsTable";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { QuickStatusUpdateModal } from "@/components/shipments/QuickStatusUpdateModal";
import { Button } from "@/components/ui/Button";
import { ApiClientError } from "@/lib/api/client";
import { fetchShipments } from "@/lib/api/shipments";
import {
  SHIPMENT_STATUS_LABELS,
  type AdminShipmentItem,
  type ShipmentStatus,
} from "@/types/shipment";

export default function AllShipmentsPage() {
  const router = useRouter();
  const [items, setItems] = useState<AdminShipmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [quickTarget, setQuickTarget] = useState<AdminShipmentItem | null>(
    null
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | "ALL">(
    "ALL"
  );
  const [bookingDateFilter, setBookingDateFilter] = useState("");
  const [sortBy, setSortBy] = useState<ShipmentSortField>("bookingDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadShipments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchShipments({
        search,
        status: statusFilter,
        bookingDate: bookingDateFilter || undefined,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotalCount(res.pagination.total);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        err instanceof Error ? err.message : "Unable to load shipments."
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    bookingDateFilter,
    page,
    router,
    search,
    sortBy,
    sortOrder,
    statusFilter,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadShipments();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadShipments]);

  const handleToggleSort = (column: ShipmentSortField) => {
    setPage(1);
    if (sortBy === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  return (
    <>
      <QuickStatusUpdateModal
        shipment={quickTarget}
        onClose={() => setQuickTarget(null)}
        onSuccess={(result) => {
          setQuickTarget(null);
          setSuccessToast(
            `Shipment ${result.shipment.trackingNumber} updated to ${
              SHIPMENT_STATUS_LABELS[result.shipment.currentStatus]
            }.`
          );
          window.setTimeout(() => setSuccessToast(null), 5000);
          void loadShipments();
        }}
      />

      <AdminLayout
        pageTitle="All Shipments"
        breadcrumb={["Admin", "All Shipments"]}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
      >
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-charcoal">
                Shipment Directory
              </h2>
              <p className="text-xs text-zinc-500">
                Search, filter, sort, view, edit, and quick-update shipments in
                PostgreSQL.
              </p>
            </div>
            <Link
              href="/shipments/create"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              <Plus className="h-4 w-4" />
              Create Shipment
            </Link>
          </div>

          {successToast ? (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successToast}</span>
            </div>
          ) : null}

          {error ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-700">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadShipments()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          ) : null}

          <RecentShipmentsTable
            title="All Shipments"
            items={items}
            isLoading={isLoading}
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            statusFilter={statusFilter}
            onStatusFilterChange={(status) => {
              setStatusFilter(status);
              setPage(1);
            }}
            bookingDateFilter={bookingDateFilter}
            onBookingDateFilterChange={(date) => {
              setBookingDateFilter(date);
              setPage(1);
            }}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onToggleSort={handleToggleSort}
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={(nextPage) => setPage(nextPage)}
            onQuickUpdate={(shipment) => setQuickTarget(shipment)}
          />
        </div>
      </AdminLayout>
    </>
  );
}
