"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Keeps a loading overlay visible until both `isBusy` is false AND the truck
 * animation has had enough time to finish its origin-to-destination trip.
 */
export function useMinimumLoading(
  isBusy: boolean,
  minDurationMs = 2150
): boolean {
  const prefersReducedMotion = useReducedMotion();
  const effectiveMinMs = prefersReducedMotion ? 500 : minDurationMs;

  const [visible, setVisible] = useState(isBusy);
  const startedAtRef = useRef<number | null>(isBusy ? Date.now() : null);

  useEffect(() => {
    if (isBusy) {
      if (startedAtRef.current === null) {
        startedAtRef.current = Date.now();
      }
      setVisible(true);
      return;
    }

    if (startedAtRef.current === null) {
      setVisible(false);
      return;
    }

    const elapsed = Date.now() - startedAtRef.current;
    const remaining = Math.max(0, effectiveMinMs - elapsed);

    if (remaining === 0) {
      startedAtRef.current = null;
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      startedAtRef.current = null;
      setVisible(false);
    }, remaining);

    return () => window.clearTimeout(timer);
  }, [effectiveMinMs, isBusy]);

  return visible;
}
