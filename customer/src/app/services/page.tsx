"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import {
  getCmsIconComponent,
  resolveServiceImageUrl,
  useWebsiteCms,
} from "@/components/providers/CmsProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export default function ServicesPage() {
  const { content, services, faqs, isLoaded } = useWebsiteCms();
  const activeServices = services.filter((s) => s.isActive);
  const steps = content.howItWorksSteps ?? [];
  const serviceFaqs = faqs.filter(
    (f) => f.isActive && f.category === "services"
  );

  return (
    <CustomerLayout>
      {/* Hero Header */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <FadeIn className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {content.servicesPageEyebrow}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            {content.servicesPageTitle}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
            {content.servicesPageDescription}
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
          {!isLoaded ? (
            <div className="grid gap-6 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-3xl border border-black/[0.06] bg-[#FAF9F7] p-7"
                />
              ))}
            </div>
          ) : activeServices.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-200 bg-[#FAF9F7] p-12 text-center">
              <p className="text-sm font-semibold text-charcoal">
                No courier services are currently published.
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Please contact our dispatch desk or check back shortly.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {activeServices.map((service, idx) => {
                const Icon = getCmsIconComponent(service.icon);
                const imgSrc = resolveServiceImageUrl(service.imageUrl);
                return (
                  <FadeIn key={service.id} delay={idx * 0.05}>
                    <div id={service.slug} className="scroll-mt-24 h-full">
                      <Card
                        padded={false}
                        className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border-black/[0.06] bg-[#FAF9F7] transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300"
                      >
                        <div>
                          {imgSrc ? (
                            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-black/[0.05] bg-white">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={imgSrc}
                                alt={service.title}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                              <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-accent shadow-xs backdrop-blur-xs">
                                <Icon className="h-5 w-5" />
                              </div>
                            </div>
                          ) : null}

                          <div className="p-7 pb-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              {!imgSrc ? (
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                                  <Icon className="h-5 w-5" />
                                </div>
                              ) : (
                                <span />
                              )}
                              <div className="flex flex-wrap items-center gap-2">
                                {service.estimatedTransit ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-zinc-500 border border-black/[0.06]">
                                    <Clock className="h-3 w-3 text-accent" />
                                    {service.estimatedTransit}
                                  </span>
                                ) : null}
                                <span className="rounded-full border border-black/[0.06] bg-white px-3 py-1 text-[11px] font-semibold text-zinc-600">
                                  {service.badge}
                                </span>
                              </div>
                            </div>

                            <h2 className="mt-4 text-xl font-bold tracking-tight text-charcoal">
                              {service.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                              {service.fullDescription || service.shortDescription}
                            </p>

                            {service.highlights.length > 0 ? (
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
                            ) : null}
                          </div>
                        </div>

                        <div className="mx-7 mb-6 flex items-center justify-between border-t border-zinc-200/70 pt-4">
                          <Link
                            href="/track"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal transition-colors hover:text-accent"
                          >
                            Track Consignment
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href="/contact"
                            className="text-xs font-medium text-zinc-500 transition-colors hover:text-charcoal"
                          >
                            Inquire Dispatch
                          </Link>
                        </div>
                      </Card>
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Operational Process */}
      <section className="border-t border-black/[0.05] bg-[#F7F5F2] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {content.howItWorksEyebrow}
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              {content.howItWorksTitle}
            </h2>
          </FadeIn>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item, idx) => {
              const Icon = getCmsIconComponent(item.icon);
              return (
                <FadeIn key={`${item.step}-${idx}`} delay={idx * 0.05}>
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

          {serviceFaqs.length > 0 ? (
            <div className="mt-12 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
                <HelpCircle className="h-4 w-4" />
                Service FAQs
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {serviceFaqs.map((faq) => (
                  <Card
                    key={faq.id}
                    className="rounded-2xl border-black/[0.06] bg-white p-5"
                  >
                    <h3 className="text-sm font-bold text-charcoal">
                      {faq.question}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                      {faq.answer}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          ) : null}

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
                  {content.servicesCtaTitle}
                </h2>
                <p className="text-sm text-zinc-400">
                  {content.servicesCtaDescription}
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
