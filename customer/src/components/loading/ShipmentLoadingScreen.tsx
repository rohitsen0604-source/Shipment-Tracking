"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/Button";

export interface ShipmentLoadingScreenProps {
  isOpen: boolean;
  heading?: string;
  supportingText?: string;
  error?: string | null;
  onRetry?: () => void;
  onDismissError?: () => void;
}

export function ShipmentLoadingScreen({
  isOpen,
  heading = "Your Shipment Is On Its Way",
  supportingText = "Preparing your shipment tracking experience...",
  error = null,
  onRetry,
  onDismissError,
}: ShipmentLoadingScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="shipment-loading-screen"
          role="status"
          aria-live="polite"
          aria-label={heading}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7F5F2]/98 px-4 backdrop-blur-md"
        >
          {/* Subtle architectural ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/[0.06] blur-3xl" />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex w-full max-w-md flex-col items-center rounded-3xl border border-black/[0.06] bg-white p-8 text-center shadow-[0_24px_60px_rgba(20,21,24,0.08)] sm:p-10"
          >
            {/* Brand Logo */}
            <BrandLogo variant="light" size="md" href="" />

            {error ? (
              <div className="mt-7 w-full space-y-5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold tracking-tight text-charcoal">
                    Unable to Load Tracking Data
                  </h2>
                  <p className="text-sm leading-relaxed text-zinc-600">
                    {error}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {onRetry ? (
                    <Button variant="primary" size="md" onClick={onRetry}>
                      <RotateCcw className="h-4 w-4" />
                      Try Again
                    </Button>
                  ) : null}
                  {onDismissError ? (
                    <Button variant="outline" size="md" onClick={onDismissError}>
                      Dismiss
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : (
              <>
                {/* Custom Shipment & Route Illustration */}
                <div className="relative mt-7 w-full overflow-hidden rounded-2xl border border-zinc-200/80 bg-[#FAF9F7] px-5 py-6">
                  {/* Route Horizon & Nodes */}
                  <svg
                    viewBox="0 0 320 96"
                    className="h-24 w-full"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    {/* Base subtle route track */}
                    <path
                      d="M28 68 H292"
                      stroke="#E4E4E7"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />

                    {/* Animated dashed route progress */}
                    <motion.path
                      d="M28 68 H292"
                      stroke="#EA580C"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="8 8"
                      initial={{ strokeDashoffset: 0 }}
                      animate={
                        prefersReducedMotion ? undefined : { strokeDashoffset: -32 }
                      }
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              repeat: Infinity,
                              duration: 1.1,
                              ease: "linear",
                            }
                      }
                    />

                    {/* Origin Hub Pin */}
                    <circle
                      cx="28"
                      cy="68"
                      r="7"
                      fill="#FFFFFF"
                      stroke="#151619"
                      strokeWidth="2.5"
                    />
                    <circle cx="28" cy="68" r="2.5" fill="#151619" />

                    {/* Destination Pin */}
                    <motion.circle
                      cx="292"
                      cy="68"
                      r="11"
                      fill="#EA580C"
                      initial={{ opacity: 0.15, scale: 0.85 }}
                      animate={
                        prefersReducedMotion
                          ? { opacity: 0.25, scale: 1 }
                          : { opacity: [0.15, 0.35, 0.15], scale: [0.85, 1.15, 0.85] }
                      }
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              repeat: Infinity,
                              duration: 1.8,
                              ease: "easeInOut",
                            }
                      }
                    />
                    <circle
                      cx="292"
                      cy="68"
                      r="7"
                      fill="#FFFFFF"
                      stroke="#EA580C"
                      strokeWidth="2.5"
                    />
                    <circle cx="292" cy="68" r="2.5" fill="#EA580C" />

                    {/* Animated Courier Vehicle & Parcel Group */}
                    <motion.g
                      initial={{ x: prefersReducedMotion ? 70 : 0 }}
                      animate={
                        prefersReducedMotion ? { x: 70 } : { x: [0, 140, 0] }
                      }
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              repeat: Infinity,
                              duration: 3.4,
                              ease: "easeInOut",
                            }
                      }
                    >
                      {/* Courier Van Body */}
                      <rect
                        x="62"
                        y="30"
                        width="50"
                        height="28"
                        rx="6"
                        fill="#151619"
                      />
                      {/* Van Cab */}
                      <path
                        d="M112 37 H125 C128.5 37 131 39.5 132.5 43 L135 50 V55 C135 56.7 133.7 58 132 58 H112 V37 Z"
                        fill="#1F2126"
                      />
                      {/* Cab Window */}
                      <path
                        d="M115 40 H124.5 L129.5 48 H115 V40 Z"
                        fill="#F4F4F5"
                      />
                      {/* Orange Courier Stripe */}
                      <rect
                        x="68"
                        y="41"
                        width="16"
                        height="4"
                        rx="2"
                        fill="#EA580C"
                      />
                      {/* Wheels */}
                      <circle cx="77" cy="59" r="5.5" fill="#FFFFFF" stroke="#151619" strokeWidth="3" />
                      <circle cx="122" cy="59" r="5.5" fill="#FFFFFF" stroke="#151619" strokeWidth="3" />

                      {/* Subtle Floating Parcel Box */}
                      <motion.g
                        animate={{ y: [0, -3, 0] }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.6,
                          ease: "easeInOut",
                        }}
                      >
                        <rect
                          x="44"
                          y="37"
                          width="14"
                          height="14"
                          rx="3"
                          fill="#FFFFFF"
                          stroke="#EA580C"
                          strokeWidth="1.75"
                        />
                        <path
                          d="M44 43 H58 M51 37 V43"
                          stroke="#EA580C"
                          strokeWidth="1.4"
                        />
                      </motion.g>
                    </motion.g>
                  </svg>

                  <div className="mt-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                    <span>Origin Hub</span>
                    <span className="text-accent">In Transit</span>
                    <span>Destination</span>
                  </div>
                </div>

                {/* Heading & Supporting Copy */}
                <div className="mt-6 space-y-2">
                  <h2 className="text-xl font-bold tracking-tight text-charcoal">
                    {heading}
                  </h2>
                  <p className="text-sm text-zinc-500">{supportingText}</p>
                </div>

                {/* Smooth Animated Progress Bar */}
                <div className="mt-6 w-full space-y-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
                    <motion.div
                      className="h-full w-2/5 rounded-full bg-accent"
                      initial={{ x: prefersReducedMotion ? "60%" : "-100%" }}
                      animate={
                        prefersReducedMotion ? { x: "60%" } : { x: "260%" }
                      }
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              repeat: Infinity,
                              duration: 1.4,
                              ease: [0.4, 0, 0.2, 1],
                            }
                      }
                    />
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
