"use client";

import { useState } from "react";
import Link from "next/link";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  appearance?: "default" | "wordmark-dot";
  showTagline?: boolean;
  href?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    box: "h-8 w-8 rounded-lg",
    icon: "h-4 w-4",
    title: "text-[13px]",
    wordmark: "text-lg",
    tagline: "text-[10px]",
  },
  md: {
    box: "h-9 w-9 rounded-lg",
    icon: "h-5 w-5",
    title: "text-[15px]",
    wordmark: "text-[22px]",
    tagline: "text-[10.5px]",
  },
  lg: {
    box: "h-11 w-11 rounded-xl",
    icon: "h-6 w-6",
    title: "text-lg",
    wordmark: "text-2xl",
    tagline: "text-[11.5px]",
  },
} as const;

export function BrandLogo({
  variant = "light",
  size = "md",
  appearance = "default",
  showTagline = false,
  href = "/",
  className,
}: BrandLogoProps) {
  const { companyName, tagline, logoSrc, isLoaded } = useCustomerCompany();
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
  const styles = SIZE_MAP[size];
  const isDarkSurface = variant === "dark";
  const resolvedLogoSrc =
    logoSrc && failedLogoSrc !== logoSrc
      ? logoSrc
      : "/images/skypost-express-logo.png";
  const showUploadedLogo = failedLogoSrc !== "/images/skypost-express-logo.png";

  if (!isLoaded && !companyName) {
    return (
      <span
        aria-label="Loading brand"
        className={cn(
          "inline-block h-6 w-24 animate-pulse rounded-lg",
          isDarkSurface ? "bg-white/15" : "bg-zinc-200/80",
          className
        )}
      />
    );
  }

  const displayName = companyName || "Courier";

  const content =
    appearance === "wordmark-dot" && !showUploadedLogo ? (
      <span className={cn("inline-flex items-baseline gap-0.5 select-none", className)}>
        <span
          className={cn(
            "font-extrabold tracking-[-0.04em] leading-none",
            styles.wordmark,
            isDarkSurface ? "text-white" : "text-[#151619]"
          )}
        >
          {displayName}
        </span>
        <span
          className={cn(
            "font-extrabold leading-none text-accent",
            styles.wordmark
          )}
          aria-hidden="true"
        >
          .
        </span>
      </span>
    ) : (
      <span className={cn("inline-flex items-center gap-3 select-none", className)}>
        {showUploadedLogo ? (
          <span
            className={cn(
              "inline-flex shrink-0 items-center justify-center overflow-hidden border bg-white p-0.5",
              styles.box,
              isDarkSurface ? "border-white/20" : "border-black/10"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedLogoSrc}
              alt={displayName}
              className="h-full w-full object-contain"
              onError={() => setFailedLogoSrc(resolvedLogoSrc)}
            />
          </span>
        ) : (
          <span
            className={cn(
              "inline-flex shrink-0 items-center justify-center border transition-colors",
              styles.box,
              isDarkSurface
                ? "border-white/15 bg-charcoal-soft text-white"
                : "border-charcoal/10 bg-charcoal text-white"
            )}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className={styles.icon}
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4 7.5L12 3.5L20 7.5V16.5L12 20.5L4 16.5V7.5Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <path
                d="M12 12L20 7.5M12 12V20.5M12 12L4 7.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                opacity="0.55"
              />
              <circle cx="12" cy="12" r="2.2" fill="#00A0E3" />
            </svg>
          </span>
        )}

        <span className="flex flex-col leading-tight">
          <span
            className={cn(
              "whitespace-nowrap font-extrabold uppercase tracking-[0.03em]",
              styles.title,
              isDarkSurface ? "text-white" : "text-[#054B81]"
            )}
          >
            {displayName}
          </span>
          {showTagline ? (
            <span
              className={cn(
                "whitespace-nowrap font-semibold tracking-tight",
                styles.tagline,
                isDarkSurface ? "text-zinc-300" : "text-charcoal/90"
              )}
            >
              {tagline || "Domestic & International Courier Service"}
            </span>
          ) : null}
        </span>
      </span>
    );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      {content}
    </Link>
  );
}
