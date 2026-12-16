"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { ShipmentStatus, StatusBreakdownItem } from "@/types/shipment";

export interface StatusDistributionChartProps {
  data: StatusBreakdownItem[];
  isLoading: boolean;
}

const BAR_COLORS: Record<ShipmentStatus, string> = {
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

export function StatusDistributionChart({
  data,
  isLoading,
}: StatusDistributionChartProps) {
  const hasAnyData = data.some((item) => item.count > 0);

  return (
    <Card className="flex flex-col justify-between p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-charcoal">
              Shipment Distribution by Status
            </h2>
            <p className="text-xs text-zinc-500">
              Live PostgreSQL aggregation across all consignments
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-canvas text-xs text-zinc-500">
          Loading status analytics...
        </div>
      ) : !hasAnyData ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-canvas px-4 text-center">
          <p className="text-sm font-semibold text-charcoal">
            No shipment metrics yet
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Status distribution will populate automatically once shipments exist
            in PostgreSQL.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -16, bottom: 24 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E4E4E7"
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "#52525B", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "#E4E4E7" }}
                interval={0}
                angle={-18}
                textAnchor="end"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#71717A", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "#F4F4F5" }}
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E4E4E7",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" name="Shipments" radius={[8, 8, 0, 0]} maxBarSize={44}>
                {data.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={BAR_COLORS[entry.status] ?? "#151619"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
