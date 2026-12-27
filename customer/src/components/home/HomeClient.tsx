"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence } from "framer-motion";
import { HeroSection } from "@/components/home/HeroSection";
import {
  ContactSection,
  HowItWorksSection,
  ServicesSection,
  WhyChooseUsSection,
} from "@/components/home/HomeSections";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { ShipmentLoadingScreen } from "@/components/loading/ShipmentLoadingScreen";
import { useWebsiteCms } from "@/components/providers/CmsProvider";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { TrackingResultSection } from "@/components/tracking/TrackingResultSection";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { ApiClientError } from "@/lib/api/client";
import { trackShipment } from "@/lib/api/shipments";
import type { PublicShipment } from "@/types/shipment";

const TRACKING_INPUT_REGEX = /^[A-Za-z0-9-]{4,40}$/;
const TRACKING_TIMEOUT_MS = 12000;

export function HomeClient() {
  const company = useCustomerCompany();
  const cms = useWebsiteCms();
  const [brandingTimedOut, setBrandingTimedOut] = useState(false);

  const [trackingInput, setTrackingInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const isBusy =
    ((!company.isLoaded || !cms.isLoaded) && !brandingTimedOut) || isSearching;
  const showLoadingScreen = useMinimumLoading(isBusy, 2150);

  const [shipmentResult, setShipmentResult] = useState<PublicShipment | null>(
    null
  );
  const [trackingError, setTrackingError] = useState<{
    message: string;
    code?: string;
    queriedId?: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBrandingTimedOut(true);
    }, 4500);

    return () => {
      window.clearTimeout(timer);
      activeControllerRef.current?.abort();
    };
  }, []);

  const focusTrackingBar = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => el.focus(), 250);
  }, []);

  const executeTrackingLookup = useCallback(async (rawId: string) => {
    const normalized = rawId.trim().toUpperCase();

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

    activeControllerRef.current?.abort();
    const controller = new AbortController();
    activeControllerRef.current = controller;

    const timeoutId = window.setTimeout(() => {
      controller.abort("REQUEST_TIMEOUT");
    }, TRACKING_TIMEOUT_MS);

    try {
      const shipment = await trackShipment(normalized, controller.signal);
      setShipmentResult(shipment);
      setTrackingError(null);
    } catch (error) {
      setShipmentResult(null);
      if (error instanceof DOMException && error.name === "AbortError") {
        setTrackingError({
          message:
            "The tracking request timed out. Please verify the backend server is running and try again.",
          code: "REQUEST_TIMEOUT",
          queriedId: normalized,
        });
      } else if (error instanceof ApiClientError) {
        setTrackingError({
          message: error.message,
          code: error.code,
          queriedId: normalized,
        });
      } else {
        setTrackingError({
          message:
            "An unexpected error occurred while fetching shipment details.",
          code: "UNKNOWN_ERROR",
          queriedId: normalized,
        });
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsSearching(false);
      window.setTimeout(() => {
        document
          .getElementById("tracking-result")
          ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    }
  }, []);

  const handleTrackingSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void executeTrackingLookup(trackingInput);
  };

  const handleResetTracking = () => {
    setShipmentResult(null);
    setTrackingError(null);
    setInputError(null);
  };

  return (
    <>
      <ShipmentLoadingScreen
        isOpen={showLoadingScreen}
        heading="Your Shipment Is On Its Way"
        supportingText={
          isSearching
            ? "Fetching live shipment status and transit milestones..."
            : "Preparing your shipment tracking experience..."
        }
      />

      <CustomerLayout overlayHeader onTrackCtaClick={focusTrackingBar}>
        <HeroSection
          trackingInput={trackingInput}
          onTrackingInputChange={(val) => {
            setTrackingInput(val);
            if (inputError) setInputError(null);
          }}
          onSubmitTracking={handleTrackingSubmit}
          inputError={inputError}
          isLoading={isSearching}
          inputRef={inputRef}
        />

        <AnimatePresence mode="wait">
          {shipmentResult || trackingError ? (
            <TrackingResultSection
              key={
                shipmentResult?.trackingNumber ??
                trackingError?.queriedId ??
                "tracking-error"
              }
              shipment={shipmentResult}
              error={trackingError}
              onReset={handleResetTracking}
              onRetry={() => void executeTrackingLookup(trackingInput)}
            />
          ) : null}
        </AnimatePresence>

        <ServicesSection />
        <HowItWorksSection />
        <WhyChooseUsSection onFocusTracking={focusTrackingBar} />
        <ContactSection />
      </CustomerLayout>
    </>
  );
}
