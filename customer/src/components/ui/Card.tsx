import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
}

export function Card({
  children,
  padded = true,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "surface-card rounded-2xl",
        padded ? "p-6" : "",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
