import Link from "next/link";
import { ArrowLeft, Compass, Search } from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";

export default function CustomerNotFoundPage() {
  return (
    <CustomerLayout>
      <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">
          We couldn&apos;t find that route.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600">
          The page you requested does not exist or may have moved. Return home or go directly to public shipment tracking.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border-subtle bg-white px-5 text-xs font-semibold text-charcoal hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Homepage
          </Link>
          <Link
            href="/track"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Search className="h-3.5 w-3.5" />
            Track a Shipment
          </Link>
        </div>
      </section>
    </CustomerLayout>
  );
}
