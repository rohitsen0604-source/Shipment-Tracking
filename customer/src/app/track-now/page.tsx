"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  MapPin,
  Package,
  Search,
  ShieldCheck,
} from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { ShipmentLoadingScreen } from "@/components/loading/ShipmentLoadingScreen";
import { useWebsiteCms } from "@/components/providers/CmsProvider";
import { TrackingResultSection } from "@/components/tracking/TrackingResultSection";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { ApiClientError } from "@/lib/api/client";
import { trackShipment } from "@/lib/api/shipments";
import type { PublicShipment } from "@/types/shipment";

const TRACKING_INPUT_REGEX = /^[A-Za-z0-9-]{4,40}$/;

export default function TrackNowPage() {
  const { content } = useWebsiteCms();
  const [trackingNumber, setTrackingNumber] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [shipmentResult, setShipmentResult] = useState<PublicShipment | null>(
    null
  );
  const [trackingError, setTrackingError] = useState<{
    message: string;
    code?: string;
    queriedId?: string;
  } | null>(null);
  const showLoadingScreen = useMinimumLoading(isSearching, 2150);

  const instructions = content.trackInstructions ?? [];

  const executeLookup = async (raw: string) => {
    const normalized = raw.trim().toUpperCase();

    if (!normalized) {
      setInputError("Please enter your shipment tracking number.");
      return;
    }

    if (!TRACKING_INPUT_REGEX.test(normalized)) {
      setInputError(
        "Tracking number must be 4–40 characters using letters, numbers, or hyphens."
      );
      setShipmentResult(null);
      setTrackingError({
        message: `"${normalized}" is not a valid tracking number format.`,
        code: "INVALID_TRACKING_ID",
        queriedId: normalized,
      });
      return;
    }

    setInputError(null);
    setTrackingError(null);
    setIsSearching(true);

    try {
      const shipment = await trackShipment(normalized);
      setShipmentResult(shipment);
    } catch (error) {
      setShipmentResult(null);
      if (error instanceof ApiClientError) {
        setTrackingError({
          message: error.message,
          code: error.code,
          queriedId: normalized,
        });
      } else {
        setTrackingError({
          message: "Unable to query tracking details right now.",
          code: "UNKNOWN_ERROR",
          queriedId: normalized,
        });
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSearching) return;
    void executeLookup(trackingNumber);
  };

  return (
    <>
      <ShipmentLoadingScreen
        isOpen={showLoadingScreen}
        heading="Your Shipment Is On Its Way"
        supportingText="Retrieving detailed shipment status and chronological timeline..."
      />

      <CustomerLayout>
        <section className="mx-auto max-w-5xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center justify-center gap-1.5 text-xs font-medium text-zinc-500"
          >
            <Link href="/" className="transition-colors hover:text-charcoal">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
            <span className="font-semibold text-charcoal">Track Now</span>
          </nav>

          <FadeIn className="space-y-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              {content.trackNowPageEyebrow}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
              {content.trackNowPageTitle}
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              {content.trackNowPageDescription}
            </p>
          </FadeIn>

          <FadeIn delay={0.08} className="mt-8">
            <Card className="rounded-3xl border-black/[0.06] bg-white p-6 shadow-[0_18px_45px_rgba(20,21,24,0.06)] sm:p-8">
              <form onSubmit={handleSubmit} noValidate>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-3 rounded-2xl border border-zinc-200 bg-[#FAF9F7] px-4 py-3 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                    <Search className="h-5 w-5 shrink-0 text-accent" />
                    <label htmlFor="track-now-input" className="sr-only">
                      Tracking Number
                    </label>
                    <input
                      id="track-now-input"
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => {
                        setTrackingNumber(e.target.value);
                        if (inputError) setInputError(null);
                      }}
                      placeholder={content.trackNowInputPlaceholder}
                      autoComplete="off"
                      spellCheck={false}
                      className="w-full bg-transparent font-mono text-sm text-charcoal placeholder:font-sans placeholder:text-zinc-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-accent px-6 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(234,88,12,0.28)] transition-colors hover:bg-accent-hover disabled:opacity-60"
                  >
                    <Package className="h-4 w-4" />
                    Track Now
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {inputError ? (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-red-600">
                    {inputError}
                  </p>
                ) : null}
              </form>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-6 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                  No registration required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  Full chronological hub timeline
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  Live dispatch milestone logs
                </span>
              </div>
            </Card>
          </FadeIn>
        </section>

        <AnimatePresence mode="wait">
          {shipmentResult || trackingError ? (
            <div key={shipmentResult?.trackingNumber ?? trackingError?.queriedId ?? "err"}>
              <TrackingResultSection
                shipment={shipmentResult}
                error={trackingError}
                onReset={() => {
                  setShipmentResult(null);
                  setTrackingError(null);
                }}
                onRetry={() => void executeLookup(trackingNumber)}
              />
              {shipmentResult ? (
                <div className="mx-auto max-w-5xl px-4 pb-6 text-center sm:px-6 lg:px-8">
                  <Link
                    href={`/track/${encodeURIComponent(shipmentResult.trackingNumber)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                  >
                    Open Dedicated Shareable Tracking Link
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : null}
            </div>
          ) : null}
        </AnimatePresence>

        {/* Guided Steps */}
        <section className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {instructions.map((item, idx) => (
              <Card
                key={`${item.step}-${idx}`}
                className="rounded-3xl border-black/[0.06] bg-white p-6"
              >
                <span className="font-mono text-lg font-bold text-accent">
                  {item.step}
                </span>
                <h2 className="mt-3 text-base font-bold text-charcoal">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                  {item.detail}
                </p>
              </Card>
            ))}
          </div>
        </section>
      </CustomerLayout>
    </>
  );
}
