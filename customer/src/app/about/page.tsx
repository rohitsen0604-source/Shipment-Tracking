"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe, ShieldCheck, Truck } from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

const PILLARS = [
  {
    icon: Truck,
    title: "Precision Dispatch Operations",
    description:
      "Every parcel is verified at acceptance, assigned a collision-resistant tracking code, and monitored across each transit checkpoint.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Chain of Custody",
    description:
      "Customers receive clear, timestamped location and status logs without needing to create an account or log in.",
  },
  {
    icon: Globe,
    title: "Built for Individuals & Commerce",
    description:
      "From single time-critical envelopes to recurring business consignments, our dispatch network adapts to your delivery cadence.",
  },
];

export default function AboutPage() {
  const company = useCustomerCompany();

  return (
    <CustomerLayout>
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <FadeIn className="max-w-3xl space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            About {company.companyName || "Us"}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            Delivering clarity, speed, and accountability on every route.
          </h1>
          <p className="text-base leading-relaxed text-zinc-600">
            {company.description ||
              "We combine hands-on dispatch supervision with straightforward parcel tracking so senders and recipients always know where their shipment stands."}
          </p>
        </FadeIn>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <FadeIn key={pillar.title} delay={idx * 0.06}>
                <Card className="h-full rounded-3xl border-black/[0.06] bg-white p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-charcoal">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {pillar.description}
                  </p>
                </Card>
              </FadeIn>
            );
          })}
        </div>

        <FadeIn delay={0.12} className="mt-12">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#151619] p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
                <CheckCircle2 className="h-4 w-4" />
                Ready to Track
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Check your shipment progress in seconds.
              </h2>
            </div>

            <Link
              href="/track"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Track a Parcel
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </FadeIn>
      </section>
    </CustomerLayout>
  );
}
