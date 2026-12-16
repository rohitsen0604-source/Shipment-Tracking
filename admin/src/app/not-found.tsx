import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function AdminNotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="max-w-md rounded-3xl border border-border-subtle bg-white p-8 shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Compass className="h-5 w-5" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-accent">
          404 · Not Found
        </p>
        <h1 className="mt-1 text-xl font-bold text-charcoal">
          Admin page not found
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          The requested console route does not exist. Return to the Operations Dashboard or sign in.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-charcoal px-4 text-xs font-semibold text-white hover:bg-charcoal-soft"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
