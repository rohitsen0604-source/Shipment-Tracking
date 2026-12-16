"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Clock,
  Download,
  Filter,
  Package,
  Printer,
  RefreshCw,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { ReportsCharts } from "@/components/reports/ReportsCharts";
import { ReportsTable } from "@/components/reports/ReportsTable";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ApiClientError } from "@/lib/api/client";
import { downloadShipmentReceiptPdf } from "@/lib/api/receipts";
import {
  downloadReportCsv,
  fetchDeliveryPerformance,
  fetchReportShipments,
  fetchReportSummary,
  fetchShipmentVolume,
  fetchStatusDistribution,
  fetchTopDestinations,
} from "@/lib/api/reports";
import { triggerBlobDownload } from "@/lib/download";
import type {
  DeliveryPerformanceResponse,
  ReportFilterParams,
  ReportShipmentsResponse,
  ReportSummaryMetrics,
  ShipmentVolumeResponse,
  StatusDistributionItem,
  TopDestinationItem,
} from "@/types/reports";
import {
  ALL_SHIPMENT_STATUSES,
  SHIPMENT_STATUS_LABELS,
  type ShipmentStatus,
} from "@/types/shipment";

type DatePreset =
  | "all"
  | "today"
  | "yesterday"
  | "last7"
  | "last30"
  | "thisMonth"
  | "lastMonth"
  | "custom";

function formatIstYyyyMmDd(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addIstDays(yyyyMmDd: string, deltaDays: number): string {
  const dt = new Date(`${yyyyMmDd}T12:00:00.000+05:30`);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatIstYyyyMmDd(dt);
}

function getPresetDates(preset: DatePreset): {
  startDate: string;
  endDate: string;
} {
  const today = formatIstYyyyMmDd(new Date());
  if (preset === "today") {
    return { startDate: today, endDate: today };
  }
  if (preset === "yesterday") {
    const yesterday = addIstDays(today, -1);
    return { startDate: yesterday, endDate: yesterday };
  }
  if (preset === "last7") {
    return { startDate: addIstDays(today, -6), endDate: today };
  }
  if (preset === "last30") {
    return { startDate: addIstDays(today, -29), endDate: today };
  }
  if (preset === "thisMonth") {
    const [year, month] = today.split("-");
    return { startDate: `${year}-${month}-01`, endDate: today };
  }
  if (preset === "lastMonth") {
    const [yearStr, monthStr] = today.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const firstOfThisMonth = new Date(Date.UTC(year, month - 1, 1, 6, 30));
    const lastOfPrevMonth = new Date(firstOfThisMonth.getTime() - 86400000);
    const prevEnd = formatIstYyyyMmDd(lastOfPrevMonth);
    const [py, pm] = prevEnd.split("-");
    return { startDate: `${py}-${pm}-01`, endDate: prevEnd };
  }
  return { startDate: "", endDate: "" };
}

function formatDurationHours(hours: number | null): string {
  if (hours === null) return "N/A";
  if (hours < 24) return `${hours.toFixed(1)} hrs`;
  const days = Math.floor(hours / 24);
  const rem = hours - days * 24;
  return `${days}d ${rem.toFixed(1)}h`;
}

const PRESET_OPTIONS: Array<{ value: DatePreset; label: string }> = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last7", label: "Last 7 Days" },
  { value: "last30", label: "Last 30 Days" },
  { value: "thisMonth", label: "This Month" },
  { value: "lastMonth", label: "Last Month" },
  { value: "custom", label: "Custom Date Range" },
];

export default function AdminReportsPage() {
  const router = useRouter();

  // Draft filter inputs
  const [preset, setPreset] = useState<DatePreset>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    ShipmentStatus | "PENDING" | "ALL"
  >("ALL");
  const [originFilter, setOriginFilter] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("");
  const [shipmentTypeFilter, setShipmentTypeFilter] = useState("ALL");
  const [searchFilter, setSearchFilter] = useState("");

  // Active applied filters sent to backend
  const [appliedFilters, setAppliedFilters] = useState<ReportFilterParams>({
    page: 1,
    limit: 15,
    sortBy: "bookingDate",
    sortOrder: "desc",
    groupBy: "auto",
  });

  const [summary, setSummary] = useState<ReportSummaryMetrics | null>(null);
  const [volume, setVolume] = useState<ShipmentVolumeResponse | null>(null);
  const [distribution, setDistribution] = useState<StatusDistributionItem[]>(
    []
  );
  const [performance, setPerformance] =
    useState<DeliveryPerformanceResponse | null>(null);
  const [topDestinations, setTopDestinations] = useState<TopDestinationItem[]>(
    []
  );
  const [tableData, setTableData] = useState<ReportShipmentsResponse | null>(
    null
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<"all" | "page" | null>(null);
  const [downloadingPdfId, setDownloadingPdfId] = useState<string | null>(null);

  const loadAllReports = useCallback(
    async (filters: ReportFilterParams) => {
      setIsLoading(true);
      setError(null);

      try {
        const [
          summaryRes,
          volumeRes,
          distRes,
          perfRes,
          destRes,
          shipmentsRes,
        ] = await Promise.all([
          fetchReportSummary(filters),
          fetchShipmentVolume(filters),
          fetchStatusDistribution(filters),
          fetchDeliveryPerformance(filters),
          fetchTopDestinations(filters),
          fetchReportShipments(filters),
        ]);

        setSummary(summaryRes);
        setVolume(volumeRes);
        setDistribution(distRes);
        setPerformance(perfRes);
        setTopDestinations(destRes);
        setTableData(shipmentsRes);
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          router.replace("/login");
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load analytics from PostgreSQL."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    void loadAllReports(appliedFilters);
  }, [appliedFilters, loadAllReports]);

  const handlePresetChange = (nextPreset: DatePreset) => {
    setPreset(nextPreset);
    if (nextPreset === "custom") return;
    const range = getPresetDates(nextPreset);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
  };

  const handleApplyFilters = () => {
    if (startDate && endDate && startDate > endDate) {
      setError("Start date cannot be after end date.");
      return;
    }

    setAppliedFilters((prev) => ({
      ...prev,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      status: statusFilter,
      origin: originFilter.trim() || undefined,
      destination: destinationFilter.trim() || undefined,
      shipmentType: shipmentTypeFilter,
      search: searchFilter.trim() || undefined,
      page: 1,
    }));
  };

  const handleResetFilters = () => {
    setPreset("all");
    setStartDate("");
    setEndDate("");
    setStatusFilter("ALL");
    setOriginFilter("");
    setDestinationFilter("");
    setShipmentTypeFilter("ALL");
    setSearchFilter("");
    setAppliedFilters({
      page: 1,
      limit: 15,
      sortBy: "bookingDate",
      sortOrder: "desc",
      groupBy: "auto",
    });
  };

  const handleExportCsv = async (scope: "all" | "page") => {
    setIsExporting(scope);
    setError(null);
    try {
      const { blob, filename } = await downloadReportCsv({
        ...appliedFilters,
        scope,
      });
      triggerBlobDownload(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to export CSV report."
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handleDownloadReceiptPdf = async (shipmentId: string) => {
    setDownloadingPdfId(shipmentId);
    setError(null);
    try {
      const { blob, filename } = await downloadShipmentReceiptPdf(
        shipmentId,
        "a4"
      );
      triggerBlobDownload(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download AWB PDF receipt."
      );
    } finally {
      setDownloadingPdfId(null);
    }
  };

  const statusMetrics: Array<{ label: string; value: number; accent?: string }> =
    summary
      ? [
          { label: "Total Shipments", value: summary.totalShipments },
          { label: "Booked", value: summary.bookedShipments },
          { label: "Picked Up", value: summary.pickedUpShipments },
          {
            label: "In Transit",
            value: summary.inTransitShipments,
          },
          { label: "Out for Delivery", value: summary.outForDeliveryShipments },
          {
            label: "Delivered",
            value: summary.deliveredShipments,
            accent: "text-emerald-700",
          },
          {
            label: "Failed Deliveries",
            value: summary.failedDeliveries,
            accent: "text-red-700",
          },
          {
            label: "Returned",
            value: summary.returnedShipments,
            accent: "text-amber-700",
          },
          { label: "On Hold", value: summary.onHoldShipments },
          { label: "Cancelled", value: summary.cancelledShipments },
        ]
      : [];

  return (
    <AdminLayout
      pageTitle="Reports & Analytics"
      breadcrumb={["Dashboard", "Reports"]}
      searchValue={searchFilter}
      onSearchChange={setSearchFilter}
    >
      <div className="space-y-6">
        {/* Report Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Reports &amp; Analytics
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Monitor shipment performance and delivery operations across Asia/Kolkata (IST) date boundaries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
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
              variant="outline"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="h-3.5 w-3.5" />
              Print Report
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={isLoading}
              onClick={() => void loadAllReports(appliedFilters)}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Date Range & Filter Bar */}
        <Card className="p-5 print:hidden">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              <Calendar className="h-3.5 w-3.5 text-accent" />
              Date Range &amp; Report Filters (IST)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handlePresetChange(opt.value)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    preset === opt.value
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border-subtle bg-white text-zinc-600 hover:border-charcoal/40 hover:text-charcoal"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setPreset("custom");
                  setStartDate(e.target.value);
                }}
                className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setPreset("custom");
                  setEndDate(e.target.value);
                }}
                className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as ShipmentStatus | "PENDING" | "ALL"
                  )
                }
                className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-charcoal outline-none focus:border-accent"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending (Non-Terminal)</option>
                {ALL_SHIPMENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {SHIPMENT_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Origin
              </label>
              <input
                type="text"
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value)}
                placeholder="e.g. Mumbai"
                className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Destination
              </label>
              <input
                type="text"
                value={destinationFilter}
                onChange={(e) => setDestinationFilter(e.target.value)}
                placeholder="e.g. Delhi"
                className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Shipment Type
              </label>
              <select
                value={shipmentTypeFilter}
                onChange={(e) => setShipmentTypeFilter(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-charcoal outline-none focus:border-accent"
              >
                <option value="ALL">All Services</option>
                {(tableData?.availableShipmentTypes ?? []).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Optional search by tracking ID, sender, receiver, or city..."
              className="w-full max-w-md rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-xs text-charcoal outline-none focus:border-accent focus:bg-white"
            />
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </Button>
              <Button variant="primary" size="sm" onClick={handleApplyFilters}>
                <Filter className="h-3.5 w-3.5" />
                Apply Filters
              </Button>
            </div>
          </div>
        </Card>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Performance KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Delivery Success Rate</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-charcoal">
              {summary?.deliverySuccessRate !== null && summary
                ? `${summary.deliverySuccessRate}%`
                : "N/A"}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              Delivered share of matching shipments
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>On-Time Delivery Rate</span>
              <Clock className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 text-2xl font-bold text-charcoal">
              {summary?.onTimeDeliveryRate !== null && summary
                ? `${summary.onTimeDeliveryRate}%`
                : "N/A"}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              {summary && summary.onTimeSampleSize > 0
                ? `Based on ${summary.onTimeSampleSize} delivered shipments with deadline`
                : "No delivered shipments with expected date"}
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Avg. Delivery Duration</span>
              <Clock className="h-4 w-4 text-charcoal" />
            </div>
            <p className="mt-2 text-2xl font-bold text-charcoal">
              {summary
                ? formatDurationHours(summary.averageDeliveryHours)
                : "—"}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              Booking to recorded delivery timestamp
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Pending Shipments</span>
              <Package className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-charcoal">
              {summary ? summary.pendingShipments : "—"}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              Active non-terminal consignments
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Delivered Today (IST)</span>
              <Package className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {summary ? summary.deliveredToday : "—"}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              Completed on current IST calendar day
            </p>
          </Card>
        </div>

        {/* 10 Status Count Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {isLoading && !summary
            ? Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-20 animate-pulse rounded-2xl border border-border-subtle bg-white"
                />
              ))
            : statusMetrics.map((metric) => (
                <Card key={metric.label} className="px-4 py-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    {metric.label}
                  </p>
                  <p
                    className={`mt-1.5 text-xl font-bold ${
                      metric.accent ?? "text-charcoal"
                    }`}
                  >
                    {metric.value}
                  </p>
                </Card>
              ))}
        </div>

        {/* Analytics Charts */}
        <ReportsCharts
          volume={volume}
          distribution={distribution}
          performance={performance}
          topDestinations={topDestinations}
          groupBy={appliedFilters.groupBy ?? "auto"}
          onGroupByChange={(groupBy) =>
            setAppliedFilters((prev) => ({ ...prev, groupBy }))
          }
          isLoading={isLoading}
        />

        {/* Detailed Shipment Report Table */}
        <ReportsTable
          items={tableData?.items ?? []}
          total={tableData?.pagination.total ?? 0}
          page={tableData?.pagination.page ?? appliedFilters.page ?? 1}
          limit={tableData?.pagination.limit ?? appliedFilters.limit ?? 15}
          totalPages={tableData?.pagination.totalPages ?? 1}
          sortBy={appliedFilters.sortBy ?? "bookingDate"}
          sortOrder={appliedFilters.sortOrder ?? "desc"}
          isLoading={isLoading}
          downloadingId={downloadingPdfId}
          onSortChange={(col) =>
            setAppliedFilters((prev) => ({
              ...prev,
              sortBy: col,
              sortOrder:
                prev.sortBy === col && prev.sortOrder === "desc"
                  ? "asc"
                  : "desc",
              page: 1,
            }))
          }
          onPageChange={(page) =>
            setAppliedFilters((prev) => ({ ...prev, page }))
          }
          onLimitChange={(limit) =>
            setAppliedFilters((prev) => ({ ...prev, limit, page: 1 }))
          }
          onDownloadReceiptPdf={(id) => void handleDownloadReceiptPdf(id)}
        />
      </div>
    </AdminLayout>
  );
}
