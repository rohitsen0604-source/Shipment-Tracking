"use client";

import type { FormEvent, RefObject } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Package } from "lucide-react";
import { useWebsiteCms } from "@/components/providers/CmsProvider";

export interface HeroSectionProps {
  trackingInput: string;
  onTrackingInputChange: (value: string) => void;
  onSubmitTracking: (e: FormEvent<HTMLFormElement>) => void;
  inputError: string | null;
  isLoading: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
}

export function HeroSection({
  trackingInput,
  onTrackingInputChange,
  onSubmitTracking,
  inputError,
  isLoading,
  inputRef,
}: HeroSectionProps) {
  const { content } = useWebsiteCms();
  const stats = content.heroStats ?? [];

  return (
    <section
      id="track-section"
      className="relative flex min-h-[640px] items-center overflow-hidden bg-[#F7F5F2] pb-16 pt-28 sm:min-h-[700px] sm:pb-20 sm:pt-32 lg:min-h-[760px]"
    >
      {/* Full-Bleed Sunlit 3D Courier Diorama Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-courier-hub.jpg"
          alt=""
          className="h-full w-full object-cover object-[72%_center] lg:object-center"
        />
        {/* Mobile/tablet subtle readability scrim only; desktop stays crisp and sunlit like reference */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#F7F5F2]/90 via-[#F7F5F2]/75 to-transparent lg:hidden" />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1140px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[440px]"
        >
          <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-zinc-500">
            {content.heroEyebrow}
          </p>

          <h1 className="mt-3.5 text-[46px] font-extrabold leading-[1.01] tracking-[-0.035em] text-[#151619] sm:text-[56px] lg:text-[62px]">
            {content.heroTitleLine1}
            <br />
            {content.heroTitleLine2}
            <br />
            <span className="text-[#F97316]">{content.heroTitleAccent}</span>
          </h1>

          <p className="mt-4 max-w-[330px] text-[13.5px] leading-[1.6] text-zinc-600">
            {content.heroDescription}
          </p>

          {/* Reference-Matched Floating White Pill Search Bar */}
          <form onSubmit={onSubmitTracking} noValidate className="mt-7 w-full max-w-[420px]">
            <div className="flex h-[52px] items-center gap-2.5 rounded-full border border-black/[0.04] bg-white p-1.5 pl-3.5 shadow-[0_14px_38px_rgba(20,21,24,0.08)]">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#F97316]"
              >
                <Package className="h-4 w-4" />
              </span>

              <label htmlFor="tracking-search-input" className="sr-only">
                Shipment Tracking Number
              </label>
              <input
                ref={inputRef}
                id="tracking-search-input"
                type="text"
                value={trackingInput}
                onChange={(e) => onTrackingInputChange(e.target.value)}
                placeholder={content.heroSearchPlaceholder}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-[#151619] placeholder:font-sans placeholder:text-zinc-400 focus:outline-none"
              />

              <button
                type="submit"
                disabled={isLoading}
                aria-label="Track Shipment"
                title="Track Shipment"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F97316] text-white shadow-[0_6px_16px_rgba(249,115,22,0.34)] transition-colors duration-150 hover:bg-[#EA580C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {inputError ? (
              <p
                role="alert"
                className="mt-2 pl-4 text-xs font-medium text-red-600"
              >
                {inputError}
              </p>
            ) : null}
          </form>

          {/* 3-Column Minimal Stat Strip */}
          {stats.length > 0 ? (
            <div className="mt-10 flex flex-wrap items-center gap-5 sm:gap-6">
              {stats.map((stat, index) => (
                <div
                  key={`${stat.label}-${index}`}
                  className="flex items-center gap-5 sm:gap-6"
                >
                  <div>
                    <p className="text-[20px] font-bold leading-tight tracking-tight text-[#151619] sm:text-[22px]">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-zinc-500">
                      {stat.label}
                    </p>
                  </div>
                  {index < stats.length - 1 ? (
                    <div
                      aria-hidden="true"
                      className="hidden h-7 w-px bg-zinc-300/80 sm:block"
                    />
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </motion.div>
      </div>
    </section>
  );
}
