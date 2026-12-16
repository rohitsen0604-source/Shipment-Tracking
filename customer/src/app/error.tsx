"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { Button } from "@/components/ui/Button";

export default function CustomerErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <CustomerLayout>
      <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-charcoal">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          We encountered an unexpected interruption loading this page. Try refreshing or return to tracking.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={reset}>
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Link
            href="/track"
            className="inline-flex h-10 items-center rounded-lg border border-border-subtle bg-white px-4 text-sm font-medium text-charcoal hover:bg-surface-muted"
          >
            Open Tracking Page
          </Link>
        </div>
      </section>
    </CustomerLayout>
  );
}
