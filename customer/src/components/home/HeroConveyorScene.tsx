"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface BeltItemConfig {
  id: string;
  kind: "parcel-lg" | "parcel-sm" | "van" | "parcel-md";
  /** Initial normalized progress along the conveyor path [0..1] */
  offset: number;
}

const BELT_ITEMS: BeltItemConfig[] = [
  { id: "item-1", kind: "parcel-lg", offset: 0.14 },
  { id: "item-2", kind: "parcel-sm", offset: 0.34 },
  { id: "item-3", kind: "van", offset: 0.56 },
  { id: "item-4", kind: "parcel-md", offset: 0.78 },
  { id: "item-5", kind: "parcel-sm", offset: 0.94 },
];

/**
 * Exact conveyor centerline in 1344x756 diorama coordinates:
 * emerges from inside the glowing orange hub tunnel, rounds the front-left bend,
 * and glides straight down-right toward the foreground.
 */
const CONVEYOR_PATH_D =
  "M 692 344 L 614 378 Q 576 396 620 424 L 1370 742";

function IsometricParcel({
  scale = 1,
  variant = "lg",
}: {
  scale?: number;
  variant?: "lg" | "md" | "sm";
}) {
  const s = variant === "lg" ? 1 : variant === "md" ? 0.88 : 0.72;
  const finalScale = scale * s;

  return (
    <g transform={`scale(${finalScale})`}>
      {/* Soft contact shadow on moving belt */}
      <ellipse cx="2" cy="14" rx="28" ry="12" fill="rgba(10,12,15,0.42)" />

      {/* Right shaded face */}
      <polygon
        points="0,20 26,7 26,-19 0,-6"
        fill="#B68658"
        stroke="#8C6239"
        strokeWidth="0.7"
      />
      {/* Left front face */}
      <polygon
        points="0,20 -26,7 -26,-19 0,-6"
        fill="#CFA070"
        stroke="#8C6239"
        strokeWidth="0.7"
      />
      {/* Sunlit top face */}
      <polygon
        points="0,-6 26,-19 0,-32 -26,-19"
        fill="#E6BE94"
        stroke="#B68658"
        strokeWidth="0.7"
      />

      {/* Packing tape stripe across top & front */}
      <polygon
        points="-4,-8 4,-4 22,-13 14,-17"
        fill="rgba(255,244,230,0.55)"
      />
      <polygon
        points="-12,-14 -6,-11 -6,12 -12,9"
        fill="rgba(255,244,230,0.28)"
      />

      {/* Shipping label + orange accent */}
      <polygon
        points="6,-1 20,-8 20,1 6,8"
        fill="#F8FAFC"
        opacity="0.92"
      />
      <polygon points="8,1 14,-2 14,1 8,4" fill="#F97316" />
    </g>
  );
}

function IsometricCourierVan() {
  return (
    <g transform="scale(1.04)">
      {/* Grounded contact shadow */}
      <ellipse cx="4" cy="16" rx="56" ry="20" fill="rgba(10,12,15,0.48)" />

      {/* Wheels */}
      <ellipse cx="-24" cy="11" rx="7" ry="9" fill="#18191D" />
      <ellipse cx="-24" cy="11" rx="3.2" ry="4.5" fill="#94A3B8" />
      <ellipse cx="22" cy="28" rx="7" ry="9" fill="#18191D" />
      <ellipse cx="22" cy="28" rx="3.2" ry="4.5" fill="#94A3B8" />

      {/* Cargo Box Left Side */}
      <polygon
        points="-46,-10 10,14 10,-26 -46,-50"
        fill="#F1F0EC"
        stroke="#D4D2CC"
        strokeWidth="0.8"
      />
      {/* Orange Brand Stripe on Cargo */}
      <polygon points="-38,-36 -28,-32 -28,-18 -38,-22" fill="#F97316" />

      {/* Cargo Box Top */}
      <polygon
        points="-46,-50 10,-26 38,-38 -18,-62"
        fill="#FFFFFF"
        stroke="#E2E0DA"
        strokeWidth="0.8"
      />

      {/* Cargo Rear/Right */}
      <polygon
        points="10,14 38,2 38,-38 10,-26"
        fill="#DCDAD4"
        stroke="#C5C2BB"
        strokeWidth="0.8"
      />

      {/* Cab Front */}
      <polygon
        points="10,14 46,28 54,14 38,-20 10,-26"
        fill="#F8F7F4"
        stroke="#D4D2CC"
        strokeWidth="0.8"
      />
      {/* Windshield */}
      <polygon
        points="18,-18 40,-12 46,2 20,-4"
        fill="#1E293B"
      />
      {/* Glowing Headlights */}
      <ellipse cx="45" cy="18" rx="4" ry="2.5" fill="#FFF7ED" />
      <ellipse cx="32" cy="24" rx="4" ry="2.5" fill="#FDBA74" />
    </g>
  );
}

export function HeroConveyorScene() {
  const prefersReducedMotion = useReducedMotion();
  const pathRef = useRef<SVGPathElement | null>(null);
  const slatGroupRef = useRef<SVGGElement | null>(null);
  const itemRefs = useRef<Array<SVGGElement | null>>([]);
  const pulseRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const totalLen = pathEl.getTotalLength();

    const positionItems = (baseShift: number) => {
      BELT_ITEMS.forEach((item, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return;

        const t = (item.offset + baseShift) % 1;
        const dist = t * totalLen;
        const pt = pathEl.getPointAtLength(dist);

        // Perspective depth scale: slightly smaller inside tunnel, larger in foreground
        const depthScale = 0.78 + t * 0.34;

        // Smooth fade-in emerging from tunnel mouth and fade-out at bottom-right edge
        let opacity = 1;
        if (t < 0.08) opacity = t / 0.08;
        else if (t > 0.93) opacity = Math.max(0, (1 - t) / 0.07);

        el.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) scale(${depthScale.toFixed(3)})`
        );
        el.setAttribute("opacity", opacity.toFixed(3));
      });
    };

    // Place items immediately on first frame
    positionItems(0);

    if (prefersReducedMotion) return;

    let rafId = 0;
    let startTime: number | null = null;
    const CYCLE_MS = 15000; // Smooth 15s full conveyor traversal

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = (elapsed % CYCLE_MS) / CYCLE_MS;

      positionItems(progress);

      // Animate belt slats continuously along the track
      if (slatGroupRef.current) {
        const slatShift = (elapsed * 0.075) % 44;
        const dx = slatShift * 0.923;
        const dy = slatShift * 0.384;
        slatGroupRef.current.setAttribute(
          "transform",
          `translate(${dx.toFixed(2)}, ${dy.toFixed(2)})`
        );
      }

      // Subtle traveling light pulse on the outer orange conveyor rail
      if (pulseRef.current) {
        const dashOffset = -((elapsed * 0.14) % 900);
        pulseRef.current.setAttribute(
          "stroke-dashoffset",
          dashOffset.toFixed(1)
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg
        viewBox="0 0 1344 756"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          {/* Clip region covering the conveyor belt lane from tunnel mouth to bottom-right */}
          <clipPath id="conveyor-belt-clip">
            <path d="M 622 332 L 732 378 L 656 410 Q 630 422 664 438 L 1360 726 L 1315 760 L 580 452 Q 535 424 576 378 Z" />
          </clipPath>

          {/* Clean sunlit road patch covering upper static van body without touching hub text */}
          <linearGradient id="road-patch-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ECE9E3" />
            <stop offset="100%" stopColor="#E1DDD6" />
          </linearGradient>

          <linearGradient id="belt-surface-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#26282E" />
            <stop offset="50%" stopColor="#1E2025" />
            <stop offset="100%" stopColor="#17191D" />
          </linearGradient>

          <linearGradient id="tunnel-glow-fade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.82" />
            <stop offset="40%" stopColor="#EA580C" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Base Sunlit 3D Diorama */}
        <image
          href="/images/hero-courier-hub.jpg"
          x="0"
          y="0"
          width="1344"
          height="756"
          preserveAspectRatio="none"
        />

        {/* Subtle road surface blend over static van roof area */}
        <path
          d="M 782 444 L 845 398 L 938 434 L 972 486 L 912 522 Z"
          fill="url(#road-patch-grad)"
          opacity="0.96"
        />

        {/* Animated 3D Conveyor Belt Surface & Moving Slats */}
        <g clipPath="url(#conveyor-belt-clip)">
          <rect
            x="520"
            y="320"
            width="860"
            height="460"
            fill="url(#belt-surface-grad)"
          />

          {/* Moving perpendicular 3D conveyor slats */}
          <g ref={slatGroupRef} opacity="0.55">
            {Array.from({ length: 28 }).map((_, i) => {
              const step = i - 3;
              const x1 = 560 + step * 34;
              const y1 = 365 + step * 14.2;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x1 + 58}
                  y2={y1 - 24}
                  stroke="#3A3D46"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              );
            })}
          </g>

          {/* Warm tunnel mouth bounce light onto the belt */}
          <polygon
            points="610,330 740,382 695,425 570,378"
            fill="url(#tunnel-glow-fade)"
          />
        </g>

        {/* Glowing Orange Outer Rail + Traveling Pulse */}
        <path
          d="M 564 388 Q 554 422 606 446 L 1300 748"
          fill="none"
          stroke="#F97316"
          strokeWidth="4"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        <path
          ref={pulseRef}
          d="M 564 388 Q 554 422 606 446 L 1300 748"
          fill="none"
          stroke="#FDBA74"
          strokeWidth="3.5"
          strokeDasharray="110 790"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Hidden reference path for getPointAtLength */}
        <path ref={pathRef} d={CONVEYOR_PATH_D} fill="none" stroke="none" />

        {/* 3D Moving Parcels & Courier Van */}
        {BELT_ITEMS.map((item, idx) => (
          <g
            key={item.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
          >
            {item.kind === "van" ? (
              <IsometricCourierVan />
            ) : (
              <IsometricParcel
                variant={
                  item.kind === "parcel-lg"
                    ? "lg"
                    : item.kind === "parcel-md"
                    ? "md"
                    : "sm"
                }
              />
            )}
          </g>
        ))}
      </svg>

      {/* Mobile/tablet readability scrim only; desktop stays crisp and sunlit */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#F7F5F2]/90 via-[#F7F5F2]/75 to-transparent lg:hidden" />
    </div>
  );
}
