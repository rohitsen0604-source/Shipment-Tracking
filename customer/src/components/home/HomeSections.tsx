"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Headphones,
  Mail,
  MapPin,
  Package,
  PackageCheck,
  Phone,
  Search,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

const SERVICES = [
  {
    icon: Truck,
    title: "Domestic Courier",
    description:
      "Dependable city-to-city parcel delivery with scheduled hub transfers and verified doorstep handoff.",
    highlight: "Nationwide coverage",
  },
  {
    icon: Zap,
    title: "Express Delivery",
    description:
      "Time-critical priority dispatch for urgent documents, sensitive packages, and next-day commitments.",
    highlight: "Priority transit lanes",
  },
  {
    icon: Building2,
    title: "Business Logistics",
    description:
      "Consistent commercial routing and streamlined consignment workflows for growing businesses.",
    highlight: "Dedicated dispatch desk",
  },
  {
    icon: Package,
    title: "Parcel Transportation",
    description:
      "Secure multi-box and standard parcel movement tracked chronologically across every checkpoint.",
    highlight: "End-to-end custody",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: PackageCheck,
    title: "Book Shipment",
    description:
      "Your parcel is registered at our dispatch desk with origin, destination, and delivery schedule.",
  },
  {
    step: "02",
    icon: Search,
    title: "Get Tracking ID",
    description:
      "Receive a unique consignment tracking number instantly—no customer registration required.",
  },
  {
    step: "03",
    icon: MapPin,
    title: "Track Shipment",
    description:
      "Enter your tracking code anytime to view live checkpoint updates, locations, and timestamps.",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Receive Delivery",
    description:
      "Follow final-mile dispatch through confirmed handover at the destination address.",
  },
];

const WHY_CHOOSE_US = [
  {
    icon: Clock,
    title: "Reliable Delivery",
    description:
      "Consistent transit schedules and disciplined hub-to-hub dispatch execution.",
  },
  {
    icon: Eye,
    title: "Shipment Visibility",
    description:
      "Clear chronological milestones capturing status, location, date, and time.",
  },
  {
    icon: ShieldCheck,
    title: "Easy Tracking",
    description:
      "Instant guest tracking by consignment ID with zero sign-up barriers.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    description:
      "Responsive dispatch coordination for delivery inquiries and assistance.",
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-black/[0.05] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Our Services
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Courier solutions engineered for every parcel.
          </h2>
          <p className="text-base leading-relaxed text-zinc-600">
            Whether sending a single priority envelope or coordinating daily
            commercial dispatches, every consignment moves with full visibility.
          </p>
        </FadeIn>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service, idx) => {
            const Icon = service.icon;
            return (
              <FadeIn key={service.title} delay={idx * 0.05} scrollReveal>
                <Card className="group flex h-full flex-col justify-between rounded-3xl border-black/[0.06] bg-[#FAF9F7] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_14px_32px_rgba(20,21,24,0.05)]">
                  <div className="space-y-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-charcoal">
                      {service.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-600">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-zinc-200/80 pt-4 text-xs font-semibold text-charcoal">
                    {service.highlight}
                  </div>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-black/[0.05] bg-[#F7F5F2] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              How It Works
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              From booking to verified delivery in four simple steps.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-500">
            Transparent milestone tracking designed without registration
            friction.
          </p>
        </FadeIn>

        <div className="relative mt-12">
          {/* Desktop step connector */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-10 hidden h-px bg-zinc-200 lg:block"
          />
          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn key={item.step} delay={idx * 0.05} scrollReveal>
                  <Card className="h-full rounded-3xl border-black/[0.06] bg-white p-6 shadow-[0_12px_36px_rgba(20,21,24,0.04)] transition-transform duration-200 hover:-translate-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums font-mono text-2xl font-bold text-accent">
                        {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-charcoal">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="mt-5 text-base font-bold tracking-tight text-charcoal">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                      {item.description}
                    </p>
                  </Card>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUsSection({
  onFocusTracking,
}: {
  onFocusTracking: () => void;
}) {
  const company = useCustomerCompany();

  return (
    <section
      id="why-us"
      className="border-t border-black/[0.05] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Deep Charcoal Contrast Card */}
          <FadeIn className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl bg-[#151619] p-8 text-white sm:p-10">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  Why Choose {company.companyName || "Us"}
                </p>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Built on precision, speed, and honest updates.
                </h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                  We remove guesswork from parcel delivery. Every checkpoint is
                  logged by our dispatch team with location, date, time, and
                  clear status context.
                </p>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={onFocusTracking}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  Track a Consignment
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </FadeIn>

          {/* 2x2 Feature Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn key={item.title} delay={idx * 0.05}>
                  <Card className="h-full rounded-3xl border-black/[0.06] bg-[#FAF9F7] p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-accent shadow-xs">
                      <Icon className="h-5 w-5" />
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
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const company = useCustomerCompany();
  const [copiedField, setCopiedField] = useState<"phone" | "email" | null>(null);

  const handleCopy = async (field: "phone" | "email", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-black/[0.05] bg-[#F7F5F2] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <FadeIn className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Customer Support
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
                Questions about a shipment?
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600">
                {company.defaultSupportMessage ||
                  "Reach our dispatch coordination team directly by phone or email for parcel inquiries and delivery assistance."}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {!company.isLoaded ? (
                <div className="space-y-3">
                  <div className="h-16 animate-pulse rounded-2xl border border-black/[0.06] bg-white" />
                  <div className="h-16 animate-pulse rounded-2xl border border-black/[0.06] bg-white" />
                  <div className="h-16 animate-pulse rounded-2xl border border-black/[0.06] bg-white" />
                </div>
              ) : (
                <>
                  {company.supportPhone ? (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                          <Phone className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-zinc-400">
                            Dispatch Desk
                          </p>
                          <p className="truncate text-sm font-semibold text-charcoal">
                            {company.supportPhone}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy("phone", company.supportPhone)
                        }
                        aria-label="Copy dispatch phone number"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-charcoal hover:text-charcoal"
                      >
                        {copiedField === "phone" ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  ) : null}

                  {company.supportEmail ? (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                          <Mail className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-zinc-400">
                            Email Support
                          </p>
                          <p className="truncate text-sm font-semibold text-charcoal">
                            {company.supportEmail}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy("email", company.supportEmail)
                        }
                        aria-label="Copy support email address"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-charcoal hover:text-charcoal"
                      >
                        {copiedField === "email" ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  ) : null}

                  {company.headquarters ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-charcoal">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-zinc-400">Hub</p>
                        <p className="break-words text-sm font-semibold text-charcoal">
                          {company.headquarters}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-7">
            <Card className="flex h-full flex-col justify-between rounded-3xl border-black/[0.06] bg-white p-7 shadow-[0_16px_42px_rgba(20,21,24,0.05)] sm:p-9">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                  <Headphones className="h-3.5 w-3.5" />
                  Direct Operations Assistance
                </div>

                <h3 className="text-2xl font-bold tracking-tight text-charcoal">
                  Connect directly with{" "}
                  {company.companyName || "our support team"}
                </h3>

                <p className="text-sm leading-relaxed text-zinc-600">
                  Keep your AWB tracking number handy when reaching out so our operations team can verify the latest transit checkpoint immediately.
                </p>

                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  {company.supportPhone ? (
                    <a
                      href={`tel:${company.supportPhone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#151619] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#27292F]"
                    >
                      <Phone className="h-4 w-4 text-accent" />
                      Call Dispatch Desk
                    </a>
                  ) : null}

                  {company.supportEmail ? (
                    <a
                      href={`mailto:${company.supportEmail}?subject=${encodeURIComponent(
                        `${company.companyName || "Courier"} Shipment Support Inquiry`
                      )}`}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                    >
                      <Mail className="h-4 w-4" />
                      Email Support Team
                    </a>
                  ) : null}

                  {!company.supportPhone && !company.supportEmail && company.isLoaded ? (
                    <Link
                      href="/track"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover sm:col-span-2"
                    >
                      <Search className="h-4 w-4" />
                      Track a Consignment Online
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-5">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  <span>
                    {company.businessHours || "Mon – Sat · 24/7 Public Tracking"}
                  </span>
                </div>

                <Link
                  href="/track"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal transition-colors hover:text-accent"
                >
                  Track a Parcel First
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
