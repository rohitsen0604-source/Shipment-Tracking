"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  getCmsIconComponent,
  resolveServiceImageUrl,
} from "@/components/providers/CmsProvider";
import type { CourierServiceDto } from "@/types/cms";

export interface ServicesCoverflowProps {
  services: CourierServiceDto[];
}

function getResponsiveOffsets(count: number): number[] {
  if (count <= 1) return [0];
  if (count === 2) return [0, 1];
  return [-2, -1, 0, 1, 2];
}

export function ServicesCoverflow({ services }: ServicesCoverflowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCompact, setIsCompact] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const count = services.length;
  const safeActive = count > 0 ? ((activeIndex % count) + count) % count : 0;

  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const offsets = getResponsiveOffsets(count);

  return (
    <div
      className="relative mt-10 select-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") goPrev();
        if (e.key === "ArrowRight") goNext();
      }}
      aria-roledescription="carousel"
      aria-label="Courier services showcase"
    >
      {/* Subtle warm sunlit ambient glow behind center card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-200/35 blur-[95px] sm:h-[420px] sm:w-[420px]"
      />

      {/* 3D Perspective Stage */}
      <div
        className="relative mx-auto flex h-[450px] w-full max-w-6xl items-center justify-center overflow-hidden sm:h-[490px]"
        style={{ perspective: "1400px" }}
      >
        {offsets.map((offset) => {
          const itemIdx = (((safeActive + offset) % count) + count) % count;
          const service = services[itemIdx];
          const Icon = getCmsIconComponent(service.icon);
          const imgSrc = resolveServiceImageUrl(service.imageUrl);
          const isCenter = offset === 0;
          const abs = Math.abs(offset);

          const xStep = isCompact ? 115 : 225;
          const x =
            abs === 0
              ? 0
              : abs === 1
              ? offset * xStep
              : offset * (isCompact ? 98 : 198);

          const scale = abs === 0 ? 1 : abs === 1 ? 0.85 : 0.71;
          const rotateY = abs === 0 ? 0 : offset < 0 ? 14 : -14;
          const zIndex = 30 - abs * 10;
          const opacity = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.56;

          // Hide outer ±2 slots on narrow mobile viewports for clean framing
          const hideOnMobile = isCompact && abs >= 2;
          if (hideOnMobile) return null;

          return (
            <motion.div
              key={`${service.id}-slot-${offset}`}
              initial={false}
              animate={{
                x,
                scale,
                rotateY,
                opacity,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 28 }
              }
              style={{
                zIndex,
                transformStyle: "preserve-3d",
              }}
              onClick={() => {
                if (!isCenter) {
                  setActiveIndex(itemIdx);
                }
              }}
              className={`absolute w-[285px] sm:w-[340px] ${
                isCenter ? "cursor-default" : "cursor-pointer"
              }`}
            >
              <div
                className={`overflow-hidden rounded-3xl border transition-shadow duration-300 ${
                  isCenter
                    ? "border-[#F97316]/50 bg-white shadow-[0_24px_60px_rgba(20,21,24,0.12)]"
                    : "border-black/[0.07] bg-[#FAF9F7] shadow-[0_14px_34px_rgba(20,21,24,0.06)]"
                }`}
              >
                {/* Top Card Visual */}
                <div
                  className={`relative aspect-[16/10] w-full overflow-hidden border-b border-black/[0.05] bg-[#F7F5F2] transition-opacity duration-300 ${
                    isCenter ? "opacity-100" : "opacity-75"
                  }`}
                >
                  {imgSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imgSrc}
                      alt={service.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Icon className="h-10 w-10 text-accent/70" />
                    </div>
                  )}
                  <div className="absolute left-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-xl border border-black/[0.06] bg-white/95 text-accent shadow-xs backdrop-blur-xs">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>

                {/* Centered Card Copy & CTA */}
                <div
                  className={`flex flex-col items-center px-6 pb-6 pt-5 text-center transition-opacity duration-300 ${
                    isCenter ? "opacity-100" : "opacity-75"
                  }`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                    {service.badge}
                  </p>
                  <h3 className="mt-1.5 text-xl font-bold tracking-tight text-charcoal">
                    {service.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 min-h-[54px] text-xs leading-relaxed text-zinc-600">
                    {service.shortDescription}
                  </p>

                  {isCenter ? (
                    <Link
                      href={`/services#${service.slug}`}
                      className="mt-5 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#151619] px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-accent"
                    >
                      Explore Service
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="mt-5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      Explore Service
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Left & Right Circular Navigation Arrows */}
        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous service"
              className="absolute left-2 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/[0.08] bg-white/95 text-[#151619] shadow-md backdrop-blur-sm transition-colors hover:border-accent hover:bg-accent hover:text-white sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next service"
              className="absolute right-2 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/[0.08] bg-white/95 text-[#151619] shadow-md backdrop-blur-sm transition-colors hover:border-accent hover:bg-accent hover:text-white sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {/* Pagination Indicators */}
      {count > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-2">
          {services.map((svc, idx) => {
            const active = idx === safeActive;
            return (
              <button
                key={svc.id}
                type="button"
                aria-label={`View ${svc.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                  active
                    ? "w-7 bg-accent"
                    : "w-2 bg-zinc-300 hover:bg-zinc-400"
                }`}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
