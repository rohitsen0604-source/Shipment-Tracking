"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  History,
  PackagePlus,
  RefreshCw,
} from "lucide-react";
import { RecentActivityCard } from "@/components/dashboard/RecentActivityCard";
import {
  RecentShipmentsTable,
  type ShipmentSortField,
} from "@/components/dashboard/RecentShipmentsTable";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { StatusDistributionChart } from "@/components/dashboard/StatusDistributionChart";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { QuickStatusUpdateModal } from "@/components/shipments/QuickStatusUpdateModal";
import { Button } from "@/components/ui/Button";
import { SystemHealthCard } from "@/components/ui/SystemHealthCard";
import { ApiClientError } from "@/lib/api/client";
import {
  fetchDashboardStats,
  fetchRecentActivity,
} from "@/lib/api/dashboard";
import { fetchShipments } from "@/lib/api/shipments";
import {
  SHIPMENT_STATUS_LABELS,
  type AdminShipmentItem,
  type DashboardStats,
  type RecentActivityItem,
  type ShipmentStatus,
} from "@/types/shipment";

export default function AdminDashboardPage() {
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [activity, setActivity] = useState<RecentActivityItem[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);

  const [shipments, setShipments] = useState<AdminShipmentItem[]>([]);
  const [shipmentsLoading, setShipmentsLoading] = useState(true);
  const [shipmentsError, setShipmentsError] = useState<string | null>(null);

  const [quickTarget, setQuickTarget] = useState<AdminShipmentItem | null>(
    null
  );
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | "ALL">(
    "ALL"
  );
  const [sortBy, setSortBy] = useState<ShipmentSortField>("bookingDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadStatsAndActivity = useCallback(async () => {
    setStatsLoading(true);
    setActivityLoading(true);
    setStatsError(null);
    try {
      const [statsData, activityData] = await Promise.all([
        fetchDashboardStats(),
        fetchRecentActivity(6),
      ]);
      setStats(statsData);
      setActivity(activityData);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setStatsError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard statistics."
      );
    } finally {
      setStatsLoading(false);
      setActivityLoading(false);
    }
  }, [router]);

  const loadShipments = useCallback(async () => {
    setShipmentsLoading(true);
    setShipmentsError(null);
    try {
      const res = await fetchShipments({
        search,
        status: statusFilter,
        sortBy,
        sortOrder,
        page,
        limit: 8,
      });
      setShipments(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotalCount(res.pagination.total);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setShipmentsError(
        err instanceof Error ? err.message : "Unable to load shipments."
      );
    } finally {
      setShipmentsLoading(false);
    }
  }, [page, router, search, sortBy, sortOrder, statusFilter]);

  useEffect(() => {
    void loadStatsAndActivity();
  }, [loadStatsAndActivity]);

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
          void loadStatsAndActivity();
          void loadShipments();
        }}
      />

      <AdminLayout
        pageTitle="Dashboard"
        breadcrumb={["Admin", "Dashboard"]}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
      >
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Quick Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-charcoal">
                Dispatch Operations Overview
              </h2>
              <p className="text-xs text-zinc-500">
                Real-time PostgreSQL metrics, status distribution, and tracking
                events.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/shipments/create"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <PackagePlus className="h-3.5 w-3.5" />
                Create Shipment
              </Link>
              <Link
                href="/shipments/update-status"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 text-xs font-semibold text-charcoal transition-colors hover:bg-surface-muted"
              >
                <RefreshCw className="h-3.5 w-3.5 text-accent" />
                Update Status
              </Link>
              <Link
                href="/tracking-history"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 text-xs font-semibold text-charcoal transition-colors hover:bg-surface-muted"
              >
                <History className="h-3.5 w-3.5 text-zinc-500" />
                Tracking History
              </Link>
            </div>
          </div>

          {successToast ? (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successToast}</span>
            </div>
          ) : null}

          {statsError || shipmentsError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-700">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{statsError ?? shipmentsError}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void loadStatsAndActivity();
                  void loadShipments();
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh Data
              </Button>
            </div>
          ) : null}

          {/* Statistics Cards */}
          <StatsGrid stats={stats} isLoading={statsLoading} />

          {/* Analytics Chart & Real Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <StatusDistributionChart
                data={stats?.statusBreakdown ?? []}
                isLoading={statsLoading}
              />
            </div>
            <div className="lg:col-span-5">
              <RecentActivityCard items={activity} isLoading={activityLoading} />
            </div>
          </div>

          {/* Recent Shipments Table with Quick Update */}
          <RecentShipmentsTable
            title="Recent Shipments"
            items={shipments}
            isLoading={shipmentsLoading}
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
            sortBy={sortBy}
            sortOrder={sortOrder}
            onToggleSort={handleToggleSort}
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={(nextPage) => setPage(nextPage)}
            onQuickUpdate={(shipment) => setQuickTarget(shipment)}
          />

          <SystemHealthCard />
        </div>
      </AdminLayout>
    </>
  );
}
