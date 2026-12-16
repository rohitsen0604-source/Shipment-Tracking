"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="max-w-md rounded-3xl border border-red-200 bg-white p-8 shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-charcoal">
          Console Interruption
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-zinc-600">
          An unexpected error interrupted this admin view. Retry loading or return to the dashboard.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="primary" size="sm" onClick={reset}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry View
          </Button>
          <Link
            href="/dashboard"
            className="inline-flex h-8 items-center rounded-lg border border-border-subtle bg-white px-3 text-xs font-medium text-charcoal hover:bg-surface-muted"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
