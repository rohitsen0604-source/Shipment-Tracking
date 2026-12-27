"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface ParcelSlot {
  id: string;
  baseScale: number;
  offset: number;
}

/**
 * All items ride ONE shared belt timeline [0..1] at identical speed so
 * parcels and the courier van maintain fixed spacing and never collide.
 */
const PARCEL_SLOTS: ParcelSlot[] = [
  { id: "parcel-a", baseScale: 0.3, offset: 0.04 },
  { id: "parcel-b", baseScale: 0.27, offset: 0.28 },
  { id: "parcel-c", baseScale: 0.34, offset: 0.78 },
];

const VAN_OFFSET = 0.53;

/**
 * Pixel-verified true visual center between top copper curb and bottom orange rail
 * in 1344x756 diorama space (verified in scratch/true_center_check.jpg).
 */
const BELT_CENTERLINE_D =
  "M 684 360 L 642 392 Q 626 406 656 422 L 712 452 L 775 486 L 834 522 L 984 608 L 1134 693 L 1284 778";

function AlloySpokes({
  cx,
  cy,
  rx,
  ry,
  tiltDeg,
  spokeRef,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  tiltDeg: number;
  spokeRef: (el: SVGGElement | null) => void;
}) {
  return (
    <g
      transform={`translate(${cx}, ${cy}) rotate(${tiltDeg}) scale(${(
        rx / ry
      ).toFixed(3)}, 1)`}
    >
      <circle cx="0" cy="0" r={ry - 0.5} fill="rgba(15,23,42,0.16)" />
      <g ref={spokeRef}>
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="0"
            x2={Math.cos((deg * Math.PI) / 180) * (ry - 1.8)}
            y2={Math.sin((deg * Math.PI) / 180) * (ry - 1.8)}
            stroke={
              deg % 120 === 0
                ? "rgba(241,245,249,0.52)"
                : "rgba(15,23,42,0.34)"
            }
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ))}
        <circle cx="0" cy="0" r={ry * 0.22} fill="rgba(51,65,85,0.85)" />
      </g>
    </g>
  );
}

export function HeroConveyorScene() {
  const prefersReducedMotion = useReducedMotion();
  const pathRef = useRef<SVGPathElement | null>(null);
  const parcelRefs = useRef<Array<SVGGElement | null>>([]);
  const vanRef = useRef<SVGGElement | null>(null);
  const rearWheelRef = useRef<SVGGElement | null>(null);
  const frontWheelRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const totalLen = pathEl.getTotalLength();

    const updateFrame = (elapsedMs: number) => {
      const cycleProgress = (elapsedMs % 18000) / 18000;

      // Grounded 3D parcels moving at unified belt speed from inside hub tunnel
      PARCEL_SLOTS.forEach((slot, idx) => {
        const el = parcelRefs.current[idx];
        if (!el) return;

        const t = (slot.offset + cycleProgress) % 1;
        const pt = pathEl.getPointAtLength(t * totalLen);

        const perspective = 0.8 + t * 0.28;
        const finalScale = slot.baseScale * perspective;

        let opacity = 1;
        if (t < 0.05) opacity = t / 0.05;
        else if (t > 0.94) opacity = Math.max(0, (1 - t) / 0.06);

        el.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(
            1
          )}) scale(${finalScale.toFixed(3)}) translate(-120, -175)`
        );
        el.setAttribute("opacity", opacity.toFixed(3));
      });

      // Grounded 3D courier van strictly on the straight belt (t >= 0.32 -> never goes off the U-turn curve)
      if (vanRef.current) {
        const tVan = (VAN_OFFSET + cycleProgress) % 1;
        const pt = pathEl.getPointAtLength(tVan * totalLen);

        const vanScale = 0.44 + (tVan - 0.32) * 0.08;

        let vanOpacity = 0;
        if (tVan < 0.32) {
          vanOpacity = 0;
        } else if (tVan < 0.38) {
          vanOpacity = (tVan - 0.32) / 0.06;
        } else if (tVan > 0.93) {
          vanOpacity = Math.max(0, (1 - tVan) / 0.07);
        } else {
          vanOpacity = 1;
        }

        vanRef.current.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(
            1
          )}) scale(${vanScale.toFixed(3)}) translate(-190, -230)`
        );
        vanRef.current.setAttribute("opacity", vanOpacity.toFixed(3));

        // Synchronized wheel rotation
        const wheelAngle = (elapsedMs * 0.25) % 360;
        rearWheelRef.current?.setAttribute(
          "transform",
          `rotate(${wheelAngle.toFixed(1)})`
        );
        frontWheelRef.current?.setAttribute(
          "transform",
          `rotate(${wheelAngle.toFixed(1)})`
        );
      }
    };

    updateFrame(0);
    if (prefersReducedMotion) return;

    let rafId = 0;
    let startTime: number | null = null;
    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      updateFrame(now - startTime);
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
          <filter
            id="ground-shadow-blur"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="6" />
          </filter>

          {/* Full open stage clip — hides parcels only inside the real hub tunnel roof (x=606..722) */}
          <clipPath id="tunnel-arch-stage-clip">
            <path d="M 520 0 L 606 0 L 606 286 L 642 292 L 718 326 L 724 140 L 1344 140 L 1344 756 L 520 756 Z" />
          </clipPath>
        </defs>

        {/* Clean Single-Road Sunlit 3D Diorama Base */}
        <image
          href="/images/hero-courier-hub-empty.jpg"
          x="0"
          y="0"
          width="1344"
          height="756"
          preserveAspectRatio="none"
        />

        {/* Hidden Reference Belt Path */}
        <path ref={pathRef} d={BELT_CENTERLINE_D} fill="none" stroke="none" />

        {/* Synchronized Parcels Emerging From Tunnel */}
        <g clipPath="url(#tunnel-arch-stage-clip)">
          {PARCEL_SLOTS.map((slot, idx) => (
            <g
              key={slot.id}
              ref={(el) => {
                parcelRefs.current[idx] = el;
              }}
            >
              <polygon
                points="118,236 226,178 122,126 14,182"
                fill="rgba(8,10,14,0.52)"
                filter="url(#ground-shadow-blur)"
              />
              <image
                href="/images/parcel-3d.png"
                x="0"
                y="0"
                width="240"
                height="233"
              />
            </g>
          ))}
        </g>

        {/* Grounded 3D Courier Van Strictly Inside Straight Belt Lane */}
        <g ref={vanRef}>
          <polygon
            points="26,204 228,304 338,248 136,148"
            fill="rgba(8,10,14,0.54)"
            filter="url(#ground-shadow-blur)"
          />
          <image
            href="/images/van-3d.png"
            x="0"
            y="0"
            width="360"
            height="300"
          />
          <AlloySpokes
            cx={43.5}
            cy={183.5}
            rx={10}
            ry={13}
            tiltDeg={-22}
            spokeRef={(el) => {
              rearWheelRef.current = el;
            }}
          />
          <AlloySpokes
            cx={219.5}
            cy={271}
            rx={10}
            ry={13}
            tiltDeg={-22}
            spokeRef={(el) => {
              frontWheelRef.current = el;
            }}
          />
        </g>
      </svg>

      {/* Mobile/tablet readability scrim only; desktop stays crisp and sunlit */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#F7F5F2]/90 via-[#F7F5F2]/75 to-transparent lg:hidden" />
    </div>
  );
}
