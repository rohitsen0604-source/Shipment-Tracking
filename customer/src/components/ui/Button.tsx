"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white hover:bg-accent-hover border border-transparent shadow-[0_1px_2px_rgba(20,21,24,0.08)]",
  secondary:
    "bg-charcoal text-white hover:bg-charcoal-soft border border-transparent",
  outline:
    "bg-surface text-charcoal border border-border-subtle hover:bg-surface-muted hover:border-border-strong",
  ghost:
    "bg-transparent text-zinc-600 hover:text-charcoal hover:bg-surface-muted border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[38px] sm:min-h-[36px] px-3.5 text-xs font-medium rounded-lg",
  md: "min-h-[44px] sm:min-h-[40px] px-4.5 text-sm font-medium rounded-lg",
  lg: "min-h-[48px] px-6 text-sm font-semibold rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
