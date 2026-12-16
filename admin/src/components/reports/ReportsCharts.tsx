"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, MapPin, PieChart as PieIcon, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type {
  DeliveryPerformanceResponse,
  ShipmentVolumeResponse,
  StatusDistributionItem,
  TopDestinationItem,
} from "@/types/reports";
import type { ShipmentStatus } from "@/types/shipment";

const STATUS_HEX: Record<ShipmentStatus, string> = {
  BOOKED: "#52525B",
  PICKED_UP: "#4F46E5",
  IN_TRANSIT: "#0284C7",
  ARRIVED_AT_HUB: "#7C3AED",
  OUT_FOR_DELIVERY: "#EA580C",
  DELIVERED: "#059669",
  DELIVERY_FAILED: "#DC2626",
  RETURNED: "#D97706",
  ON_HOLD: "#CA8A04",
  CANCELLED: "#71717A",
};

function ChartSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-2xl border border-dashed border-border-subtle bg-canvas" />
  );
}

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-canvas px-4 text-center text-xs text-zinc-500">
      {message}
    </div>
  );
}

export interface ReportsChartsProps {
  volume: ShipmentVolumeResponse | null;
  distribution: StatusDistributionItem[];
  performance: DeliveryPerformanceResponse | null;
  topDestinations: TopDestinationItem[];
  groupBy: "auto" | "day" | "week" | "month";
  onGroupByChange: (value: "auto" | "day" | "week" | "month") => void;
  isLoading: boolean;
}

export function ReportsCharts({
  volume,
  distribution,
  performance,
  topDestinations,
  groupBy,
  onGroupByChange,
  isLoading,
}: ReportsChartsProps) {
  const nonZeroDistribution = distribution.filter((item) => item.count > 0);

  const performanceData = performance
    ? [
        {
          category: "Delivered",
          Shipments: performance.shipmentOutcomes.delivered,
          Events: performance.trackingEvents.deliveredEvents,
        },
        {
          category: "Failed Attempts",
          Shipments: performance.shipmentOutcomes.deliveryFailed,
          Events: performance.trackingEvents.deliveryFailedEvents,
        },
        {
          category: "Returned",
          Shipments: performance.shipmentOutcomes.returned,
          Events: performance.trackingEvents.returnedEvents,
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {/* 1. Shipment Volume Over Time */}
      <Card className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-charcoal">
                Shipment Volume Over Time
              </h3>
              <p className="text-xs text-zinc-500">
                Grouped by booking date in Asia/Kolkata ({volume?.grouping ?? "day"})
              </p>
            </div>
          </div>

          <select
            aria-label="Volume chart grouping"
            value={groupBy}
            onChange={(e) =>
              onGroupByChange(
                e.target.value as "auto" | "day" | "week" | "month"
              )
            }
            className="rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-xs font-medium text-charcoal outline-none focus:border-accent print:hidden"
          >
            <option value="auto">Auto grouping</option>
            <option value="day">Daily</option>
            <option value="week">Weekly</option>
            <option value="month">Monthly</option>
          </select>
        </div>

        {isLoading ? (
          <ChartSkeleton />
        ) : !volume || volume.series.length === 0 ? (
          <ChartEmpty message="No shipments match the active filters for volume plotting." />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={volume.series}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#71717A", fontSize: 11 }}
                  axisLine={{ stroke: "#E4E4E7" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#71717A", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E4E4E7",
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="totalShipments"
                  name="Booked Shipments"
                  stroke="#EA580C"
                  fill="#FFEDD5"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="deliveredShipments"
                  name="Currently Delivered"
                  stroke="#059669"
                  fill="#D1FAE5"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* 2. Status Distribution Donut */}
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-charcoal/5 text-charcoal">
            <PieIcon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-charcoal">
              Shipment Status Distribution
            </h3>
            <p className="text-xs text-zinc-500">
              Share of matching shipments across all 10 lifecycle statuses
            </p>
          </div>
        </div>

        {isLoading ? (
          <ChartSkeleton />
        ) : nonZeroDistribution.length === 0 ? (
          <ChartEmpty message="No shipments match the active filters for status distribution." />
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            <div className="h-60 w-full sm:col-span-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroDistribution}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={2}
                  >
                    {nonZeroDistribution.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_HEX[entry.status] ?? "#52525B"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, _name, props) => {
                      const pct =
                        (props?.payload as StatusDistributionItem | undefined)
                          ?.percentage ?? 0;
                      return [`${value} (${pct}%)`, "Shipments"];
                    }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E4E4E7",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 sm:col-span-6">
              {nonZeroDistribution.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-charcoal">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_HEX[item.status] }}
                    />
                    {item.label}
                  </span>
                  <span className="font-mono text-zinc-600">
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* 3. Delivery Performance (Shipments vs Events) */}
      <Card className="p-6">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-charcoal">
              Delivery Performance Breakdown
            </h3>
            <p className="text-xs text-zinc-500">
              Distinguishes unique shipments from recorded tracking events
            </p>
          </div>
        </div>

        {isLoading ? (
          <ChartSkeleton />
        ) : !performance ? (
          <ChartEmpty message="No delivery performance data available." />
        ) : (
          <>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={performanceData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E4E4E7"
                  />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: "#52525B", fontSize: 11 }}
                    axisLine={{ stroke: "#E4E4E7" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#71717A", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E4E4E7",
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="Shipments"
                    name="Unique Shipments (Current Status)"
                    fill="#151619"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="Events"
                    name="Tracking History Events"
                    fill="#EA580C"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
              {performance.clarification}
            </p>
          </>
        )}
      </Card>

      {/* 4. Top Destinations */}
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-charcoal">
              Top Destinations
            </h3>
            <p className="text-xs text-zinc-500">
              Most active destination cities with delivered and pending counts
            </p>
          </div>
        </div>

        {isLoading ? (
          <ChartSkeleton />
        ) : topDestinations.length === 0 ? (
          <ChartEmpty message="No destination records match the active filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="py-2.5 pr-3">Destination</th>
                  <th className="px-3 py-2.5 text-right">Shipments</th>
                  <th className="px-3 py-2.5 text-right">Delivered</th>
                  <th className="pl-3 py-2.5 text-right">Pending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {topDestinations.map((dest) => (
                  <tr key={dest.destination} className="hover:bg-canvas/60">
                    <td className="py-2.5 pr-3 font-semibold text-charcoal">
                      {dest.destination}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-charcoal">
                      {dest.shipmentCount}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-emerald-700">
                      {dest.deliveredCount}
                    </td>
                    <td className="pl-3 py-2.5 text-right font-mono text-amber-700">
                      {dest.pendingCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
