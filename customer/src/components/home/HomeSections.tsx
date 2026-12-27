"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
import {
  getCmsIconComponent,
  useWebsiteCms,
} from "@/components/providers/CmsProvider";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export function ServicesSection() {
  const { content, services, isLoaded } = useWebsiteCms();
  const activeServices = services.filter((s) => s.isActive);

  return (
    <section
      id="services"
      className="border-t border-black/[0.05] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <FadeIn className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {content.servicesEyebrow}
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              {content.servicesTitle}
            </h2>
            <p className="text-base leading-relaxed text-zinc-600">
              {content.servicesDescription}
            </p>
          </FadeIn>

          <Link
            href="/services"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-charcoal transition-colors hover:text-accent"
          >
            View All Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {!isLoaded ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-60 animate-pulse rounded-3xl border border-black/[0.06] bg-[#FAF9F7] p-6"
              />
            ))
          ) : activeServices.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-200 bg-[#FAF9F7] p-8 text-center text-sm text-zinc-500 sm:col-span-2 lg:col-span-4">
              No active courier services configured yet.
            </div>
          ) : (
            activeServices.map((service, idx) => {
              const Icon = getCmsIconComponent(service.icon);
              return (
                <FadeIn key={service.id} delay={idx * 0.05} scrollReveal>
                  <Link
                    href={`/services#${service.slug}`}
                    className="block h-full"
                  >
                    <Card className="group flex h-full flex-col justify-between rounded-3xl border-black/[0.06] bg-[#FAF9F7] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_14px_32px_rgba(20,21,24,0.05)]">
                      <div className="space-y-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent transition-transform duration-200 group-hover:scale-105">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-bold tracking-tight text-charcoal">
                          {service.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-zinc-600">
                          {service.shortDescription}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-2 border-t border-zinc-200/80 pt-4 text-xs font-semibold text-charcoal">
                        <span>{service.badge}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent" />
                      </div>
                    </Card>
                  </Link>
                </FadeIn>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { content } = useWebsiteCms();
  const steps = content.howItWorksSteps ?? [];

  return (
    <section
      id="how-it-works"
      className="border-t border-black/[0.05] bg-[#F7F5F2] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {content.howItWorksEyebrow}
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              {content.howItWorksTitle}
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-500">
            {content.howItWorksSubtitle}
          </p>
        </FadeIn>

        <div className="relative mt-12">
          {/* Desktop step connector */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-10 hidden h-px bg-zinc-200 lg:block"
          />
          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item, idx) => {
              const Icon = getCmsIconComponent(item.icon);
              return (
                <FadeIn key={`${item.step}-${idx}`} delay={idx * 0.05} scrollReveal>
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
  const { content } = useWebsiteCms();
  const items = content.whyChooseItems ?? [];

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
                  {content.whyChooseEyebrow ||
                    `Why Choose ${company.companyName || "Us"}`}
                </p>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {content.whyChooseTitle}
                </h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {content.whyChooseDescription}
                </p>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={onFocusTracking}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  {content.whyChooseCtaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </FadeIn>

          {/* 2x2 Feature Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {items.map((item, idx) => {
              const Icon = getCmsIconComponent(item.icon);
              return (
                <FadeIn key={`${item.title}-${idx}`} delay={idx * 0.05}>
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
  const { content } = useWebsiteCms();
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
                {content.contactSectionEyebrow}
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
                {content.contactSectionTitle}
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
