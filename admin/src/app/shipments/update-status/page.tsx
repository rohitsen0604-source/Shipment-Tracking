"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, RefreshCw, Search } from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ApiClientError } from "@/lib/api/client";
import { fetchShipments } from "@/lib/api/shipments";
import type { AdminShipmentItem } from "@/types/shipment";

export default function SelectShipmentToUpdatePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<AdminShipmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadShipments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchShipments({ search, limit: 12 });
      setItems(res.items);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
      }
    } finally {
      setIsLoading(false);
    }
  }, [router, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadShipments(), 180);
    return () => window.clearTimeout(timer);
  }, [loadShipments]);

  return (
    <AdminLayout
      pageTitle="Update Shipment Status"
      breadcrumb={["Admin", "Update Status"]}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <Card className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-charcoal">
              Select a Shipment to Update
            </h2>
            <p className="text-xs text-zinc-500">
              Choose an existing shipment from PostgreSQL to record a new status
              milestone.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by tracking number, sender, receiver, or city..."
              className="w-full bg-transparent text-sm text-charcoal placeholder:text-zinc-400 focus:outline-none"
            />
          </div>

          {isLoading ? (
            <p className="py-6 text-center text-xs text-zinc-500">
              Loading shipments...
            </p>
          ) : items.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">
              No matching shipments found.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-charcoal">
                        {item.trackingNumber}
                      </span>
                      <StatusBadge status={item.currentStatus} />
                    </div>
                    <p className="text-xs text-zinc-500">
                      {item.origin} → {item.destination} · Receiver:{" "}
                      {item.receiverName}
                    </p>
                  </div>

                  <Link
                    href={`/shipments/${encodeURIComponent(
                      item.id
                    )}/update-status`}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Update Status
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
