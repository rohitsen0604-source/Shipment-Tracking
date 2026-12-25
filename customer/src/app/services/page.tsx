"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  PackageCheck,
  Search,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

const CORE_SERVICES = [
  {
    icon: Truck,
    badge: "Nationwide Route Network",
    title: "Domestic Courier",
    description:
      "Dependable city-to-city parcel delivery with scheduled hub transfers and verified doorstep handoff.",
    highlights: [
      "Doorstep pickup & destination delivery",
      "Hub-by-hub custody checkpoints",
      "Guest consignment tracking with zero sign-up",
    ],
  },
  {
    icon: Zap,
    badge: "Priority Dispatch",
    title: "Express Delivery",
    description:
      "Time-critical priority dispatch for urgent documents, sensitive packages, and fast regional commitments.",
    highlights: [
      "Priority sorting & expedited dispatch",
      "Scheduled expected delivery dates",
      "Clear timestamped milestone updates",
    ],
  },
  {
    icon: Building2,
    badge: "Commercial Accounts",
    title: "Business Logistics",
    description:
      "Consistent commercial routing and streamlined consignment workflows for growing businesses.",
    highlights: [
      "Multi-package commercial consignments",
      "Printable Air Waybill & 4x6 label support",
      "Dedicated dispatch coordination desk",
    ],
  },
  {
    icon: Package,
    badge: "Standard & Multi-Box",
    title: "Parcel Transportation",
    description:
      "Secure multi-box and standard parcel movement tracked chronologically across every transit hub.",
    highlights: [
      "Handled by parcel count & actual weight",
      "Special handling instructions recorded at booking",
      "Direct recipient handover verification",
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: PackageCheck,
    title: "Book Shipment",
    description:
      "Consignment details, origin, destination, and handling instructions are logged at dispatch.",
  },
  {
    step: "02",
    icon: Search,
    title: "Receive Tracking ID",
    description:
      "A unique tracking number and scannable receipt are issued immediately upon booking.",
  },
  {
    step: "03",
    icon: MapPin,
    title: "Monitor Checkpoints",
    description:
      "Follow pickup, linehaul transit, hub arrivals, and final-mile dispatch milestones.",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Verified Delivery",
    description:
      "Confirmed doorstep delivery closes the shipment timeline with recorded date and time.",
  },
];

export default function ServicesPage() {
  const company = useCustomerCompany();

  return (
    <CustomerLayout>
      {/* Hero Header */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <FadeIn className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Courier &amp; Logistics Services
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            Shipping solutions tailored for every consignment.
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
            {company.companyName
              ? `${company.companyName} delivers structured domestic courier, express priority, business logistics, and standard parcel transportation with complete milestone transparency.`
              : "Structured domestic courier, express priority, business logistics, and standard parcel transportation with complete milestone transparency."}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/track"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Track a Shipment
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/support"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-subtle bg-white px-6 text-xs font-semibold text-charcoal transition-colors hover:bg-surface-muted"
            >
              Contact Support
            </Link>
          </div>
        </FadeIn>
      </section>

      {/* Core Services Grid */}
      <section className="border-t border-black/[0.05] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {CORE_SERVICES.map((service, idx) => {
              const Icon = service.icon;
              return (
                <FadeIn key={service.title} delay={idx * 0.05}>
                  <Card className="flex h-full flex-col justify-between rounded-3xl border-black/[0.06] bg-[#FAF9F7] p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full border border-black/[0.06] bg-white px-3 py-1 text-[11px] font-semibold text-zinc-600">
                          {service.badge}
                        </span>
                      </div>

                      <h2 className="mt-5 text-xl font-bold tracking-tight text-charcoal">
                        {service.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                        {service.description}
                      </p>

                      <ul className="mt-5 space-y-2 border-t border-zinc-200/80 pt-4">
                        {service.highlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-center gap-2 text-xs font-medium text-zinc-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Card>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* Operational Process */}
      <section className="border-t border-black/[0.05] bg-[#F7F5F2] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Dispatch Workflow
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              How every consignment moves from acceptance to delivery
            </h2>
          </FadeIn>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn key={item.step} delay={idx * 0.05}>
                  <Card className="h-full rounded-3xl border-black/[0.06] bg-white p-6">
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums font-mono text-2xl font-bold text-accent">
                        {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-charcoal">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-charcoal">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                      {item.description}
                    </p>
                  </Card>
                </FadeIn>
              );
            })}
          </div>

          {/* Bottom Charcoal Banner */}
          <FadeIn delay={0.1} className="mt-12">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#151619] p-8 text-white sm:flex-row sm:items-center sm:p-10">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-accent">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    Verified Chain of Custody
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    24/7 Public Tracking
                  </span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Already have a tracking number?
                </h2>
                <p className="text-sm text-zinc-400">
                  Check live status and checkpoint history in seconds—no sign-up needed.
                </p>
              </div>
              <Link
                href="/track"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                Track Shipment
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </CustomerLayout>
  );
}
