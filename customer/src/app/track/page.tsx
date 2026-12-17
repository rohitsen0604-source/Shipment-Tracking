"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Package,
  Search,
} from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { ShipmentLoadingScreen } from "@/components/loading/ShipmentLoadingScreen";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { TrackingResultSection } from "@/components/tracking/TrackingResultSection";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { ApiClientError } from "@/lib/api/client";
import { trackShipment } from "@/lib/api/shipments";
import type { PublicShipment } from "@/types/shipment";

const TRACKING_INPUT_REGEX = /^[A-Za-z0-9-]{4,40}$/;

const TRACKING_INSTRUCTIONS = [
  {
    step: "01",
    title: "Locate Your Tracking Number",
    detail:
      "Find your unique consignment code on your dispatch receipt or booking confirmation.",
  },
  {
    step: "02",
    title: "Enter Without Spaces",
    detail:
      "Type the alphanumeric code and hyphens into the search box above and select Track Shipment.",
  },
  {
    step: "03",
    title: "Inspect Live Milestones",
    detail:
      "Review current status, expected delivery date, and chronological hub-by-hub updates immediately—no login needed.",
  },
];

const FAQS = [
  {
    question: "Do I need an account to track my shipment?",
    answer:
      "No. Customer tracking is completely public and registration-free. You only need a valid tracking number.",
  },
  {
    question: "What do the shipment statuses mean?",
    answer:
      "Shipments progress through Booked, Picked Up, In Transit, Arrived at Hub, Out for Delivery, and Delivered (or Delivery Failed / Returned if an exception occurs).",
  },
  {
    question: "Why is my tracking number showing as not found?",
    answer:
      "Double-check that every letter, number, and hyphen matches your receipt. If the shipment was just booked, verify the code with the sender or our support desk.",
  },
];

export default function TrackPage() {
  const router = useRouter();
  const company = useCustomerCompany();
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
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const showLoadingScreen = useMinimumLoading(isSearching, 2150);

  const handleSearch = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSearching) return;

    const normalized = trackingNumber.trim().toUpperCase();

    if (!normalized) {
      setInputError("Please enter a shipment tracking number.");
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
      router.push(`/track/${encodeURIComponent(normalized)}`);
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

  return (
    <>
      <ShipmentLoadingScreen
        isOpen={showLoadingScreen}
        heading="Your Shipment Is On Its Way"
        supportingText="Looking up live shipment status and transit milestones..."
      />

      <CustomerLayout>
        <section className="mx-auto max-w-4xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center justify-center gap-1.5 text-xs font-medium text-zinc-500"
          >
            <Link href="/" className="transition-colors hover:text-charcoal">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
            <span className="font-semibold text-charcoal">Track Shipment</span>
          </nav>

          <FadeIn className="space-y-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Live Consignment Lookup
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
              Track Your Shipment
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              Enter your {company.companyName || "consignment"} tracking number
              to check current delivery progress, expected arrival, and full
              milestone history.
            </p>
          </FadeIn>

          <FadeIn delay={0.08} className="mt-8">
            <Card className="rounded-3xl border-black/[0.06] bg-white p-6 shadow-[0_18px_45px_rgba(20,21,24,0.06)] sm:p-8">
              <form onSubmit={(e) => void handleSearch(e)} noValidate>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-3 rounded-2xl border border-zinc-200 bg-[#FAF9F7] px-4 py-3 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                    <Search className="h-5 w-5 shrink-0 text-accent" />
                    <label htmlFor="track-page-input" className="sr-only">
                      Tracking Number
                    </label>
                    <input
                      id="track-page-input"
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => {
                        setTrackingNumber(e.target.value);
                        if (inputError) setInputError(null);
                      }}
                      placeholder="Enter tracking number"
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
                    Track Shipment
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {inputError ? (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-red-600">
                    {inputError}
                  </p>
                ) : null}
              </form>
            </Card>
          </FadeIn>
        </section>

        <TrackingResultSection
          shipment={shipmentResult}
          error={trackingError}
          onReset={() => {
            setShipmentResult(null);
            setTrackingError(null);
          }}
        />

        {/* Tracking Instructions */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Tracking Instructions
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-charcoal">
              How to look up your parcel
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {TRACKING_INSTRUCTIONS.map((item) => (
              <Card
                key={item.step}
                className="rounded-3xl border-black/[0.06] bg-white p-6"
              >
                <span className="font-mono text-lg font-bold text-accent">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                  {item.detail}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-accent" />
            <h2 className="text-2xl font-bold tracking-tight text-charcoal">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <Card
                  key={faq.question}
                  padded={false}
                  className="overflow-hidden rounded-2xl border-black/[0.06] bg-white"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenFaqIndex((prev) => (prev === idx ? null : idx))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-charcoal">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-accent" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-zinc-100"
                      >
                        <p className="px-6 py-4 text-sm leading-relaxed text-zinc-600">
                          {faq.answer}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </Card>
              );
            })}
          </div>
        </section>
      </CustomerLayout>
    </>
  );
}
