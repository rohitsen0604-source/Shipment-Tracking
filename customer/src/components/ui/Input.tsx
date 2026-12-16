import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
        >
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={cn(
          "h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-charcoal placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/25",
          error
            ? "border-red-500 focus:border-red-500"
            : "border-border-subtle focus:border-accent",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-zinc-500">{hint}</p>
      ) : null}
    </div>
  );
}
