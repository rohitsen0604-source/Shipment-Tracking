"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { ShipmentLoadingScreen } from "@/components/loading/ShipmentLoadingScreen";
import { TrackingResultSection } from "@/components/tracking/TrackingResultSection";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { ApiClientError } from "@/lib/api/client";
import { trackShipment } from "@/lib/api/shipments";
import { TERMINAL_STATUSES, type PublicShipment } from "@/types/shipment";

const AUTO_REFRESH_INTERVAL_MS = 15000;

function formatCheckedTime(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

export default function TrackingDetailsPage({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}) {
  const { trackingId } = use(params);
  const decodedId = decodeURIComponent(trackingId).trim().toUpperCase();

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [shipment, setShipment] = useState<PublicShipment | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [refreshWarning, setRefreshWarning] = useState<string | null>(null);
  const [error, setError] = useState<{
    message: string;
    code?: string;
    queriedId?: string;
  } | null>(null);

  const inFlightRef = useRef(false);
  const shipmentRef = useRef<PublicShipment | null>(null);
  shipmentRef.current = shipment;
  const showInitialLoadingScreen = useMinimumLoading(isInitialLoading, 2150);

  const fetchLatest = useCallback(
    async (mode: "initial" | "background" | "manual") => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;

      if (mode === "initial") {
        setIsInitialLoading(true);
        setError(null);
      } else {
        setIsRefreshing(true);
      }

      try {
        const data = await trackShipment(decodedId);
        setShipment(data);
        setError(null);
        setRefreshWarning(null);
        setLastSyncedAt(formatCheckedTime(new Date()));
      } catch (err) {
        // Preserve last successful shipment info during temporary background network failures
        if (mode !== "initial" && shipmentRef.current) {
          setRefreshWarning(
            "Temporary connection issue while refreshing. Showing the last verified tracking update."
          );
        } else {
          setShipment(null);
          if (err instanceof ApiClientError) {
            setError({
              message: err.message,
              code: err.code,
              queriedId: decodedId,
            });
          } else {
            setError({
              message: "Unable to load tracking details right now.",
              code: "UNKNOWN_ERROR",
              queriedId: decodedId,
            });
          }
        }
      } finally {
        inFlightRef.current = false;
        if (mode === "initial") {
          setIsInitialLoading(false);
        } else {
          setIsRefreshing(false);
        }
      }
    },
    [decodedId]
  );

  // Initial load
  useEffect(() => {
    void fetchLatest("initial");
  }, [fetchLatest]);

  // 15-second auto-refresh while visible and not terminal; immediate refresh on tab activation
  useEffect(() => {
    if (!shipment || TERMINAL_STATUSES.has(shipment.currentStatus)) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchLatest("background");
      }
    }, AUTO_REFRESH_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchLatest("background");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchLatest, shipment]);

  return (
    <>
      <ShipmentLoadingScreen
        isOpen={showInitialLoadingScreen}
        heading="Your Shipment Is On Its Way"
        supportingText={`Fetching live milestones for ${decodedId}...`}
      />

      <CustomerLayout>
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-500"
            >
              <Link href="/" className="transition-colors hover:text-charcoal">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
              <Link
                href="/track"
                className="transition-colors hover:text-charcoal"
              >
                Track Shipment
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
              <span className="font-mono font-semibold text-charcoal">
                {decodedId}
              </span>
            </nav>

            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 transition-colors hover:text-charcoal"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Track Another Shipment
            </Link>
          </div>
        </div>

        <TrackingResultSection
          shipment={shipment}
          error={error}
          onRetry={() => void fetchLatest("initial")}
          onRefresh={() => void fetchLatest("manual")}
          isRefreshing={isRefreshing}
          lastSyncedAt={lastSyncedAt}
          refreshWarning={refreshWarning}
          showFullPageLink={false}
        />
      </CustomerLayout>
    </>
  );
}
