"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
import { ServicesCoverflow } from "@/components/home/ServicesCoverflow";
import {
  getCmsIconComponent,
  resolveServiceImageUrl,
  useWebsiteCms,
} from "@/components/providers/CmsProvider";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { buildWhatsAppUrl, WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export function ServicesSection() {
  const { content, services, isLoaded } = useWebsiteCms();
  const activeServices = services.filter((s) => s.isActive);

  return (
    <section
      id="services"
      className="border-t border-black/[0.05] bg-white py-20 text-charcoal sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:items-end md:text-left">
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
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#FAF9F7] px-4 py-2 text-xs font-semibold text-charcoal transition-colors hover:border-accent hover:bg-accent hover:text-white"
          >
            View All Services
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!isLoaded ? (
          <div className="mt-12 flex justify-center">
            <div className="h-[440px] w-full max-w-[340px] animate-pulse rounded-3xl border border-black/[0.06] bg-[#FAF9F7]" />
          </div>
        ) : activeServices.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-zinc-200 bg-[#FAF9F7] p-10 text-center text-sm text-zinc-500">
            No active courier services configured yet.
          </div>
        ) : (
          <ServicesCoverflow services={activeServices} />
        )}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { content } = useWebsiteCms();
  const steps = content.howItWorksSteps ?? [];
  const count = steps.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const activeStep = steps[safeIndex];

  useEffect(() => {
    if (count <= 1 || isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [count, isPaused, prefersReducedMotion]);

  const handlePrev = () => {
    if (count <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    if (count <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const ActiveIcon = activeStep
    ? getCmsIconComponent(activeStep.icon)
    : Clock;

  return (
    <section
      id="how-it-works"
      className="border-t border-black/[0.05] bg-[#F7F5F2] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="max-w-xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {content.howItWorksEyebrow}
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            {content.howItWorksTitle}
          </h2>
        </FadeIn>

        {activeStep ? (
          <div
            className="mt-12"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="relative mx-auto flex max-w-4xl items-center justify-center gap-3 sm:gap-6">
              {/* Left Arrow */}
              <button
                type="button"
                onClick={handlePrev}
                disabled={count <= 1}
                aria-label="Previous step"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/[0.08] bg-white text-charcoal shadow-sm transition-colors hover:border-accent hover:bg-accent hover:text-white disabled:opacity-40 sm:h-12 sm:w-12"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Large Single Sequential Card */}
              <div className="min-w-0 flex-1 overflow-hidden">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={`${activeStep.step}-${safeIndex}`}
                    custom={direction}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, x: direction > 0 ? 48 : -48, scale: 0.98 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: direction > 0 ? -48 : 48, scale: 0.98 }
                    }
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Card className="mx-auto flex min-h-[260px] flex-col justify-between rounded-3xl border-black/[0.06] bg-white p-8 shadow-[0_18px_48px_rgba(20,21,24,0.06)] sm:min-h-[290px] sm:p-11">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="tabular-nums font-mono text-4xl font-extrabold tracking-tight text-accent sm:text-5xl">
                            {activeStep.step}
                          </span>
                          <span className="rounded-full bg-[#FAF9F7] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border border-black/[0.05]">
                            Step {safeIndex + 1} of {count}
                          </span>
                        </div>
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                          <ActiveIcon className="h-7 w-7" />
                        </div>
                      </div>

                      <div className="mt-7 space-y-3">
                        <h3 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
                          {activeStep.title}
                        </h3>
                        <p className="max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                          {activeStep.description}
                        </p>
                      </div>
                    </Card>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Arrow */}
              <button
                type="button"
                onClick={handleNext}
                disabled={count <= 1}
                aria-label="Next step"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/[0.08] bg-white text-charcoal shadow-sm transition-colors hover:border-accent hover:bg-accent hover:text-white disabled:opacity-40 sm:h-12 sm:w-12"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Step Selector Pills */}
            {count > 1 ? (
              <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                {steps.map((step, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={`${step.step}-${idx}`}
                      type="button"
                      onClick={() => {
                        setDirection(idx >= safeIndex ? 1 : -1);
                        setActiveIndex(idx);
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        isActive
                          ? "border-accent bg-accent text-white shadow-xs"
                          : "border-black/[0.07] bg-white text-zinc-600 hover:border-zinc-300 hover:text-charcoal"
                      }`}
                    >
                      <span className="font-mono">{step.step}</span>
                      <span className="hidden sm:inline">{step.title}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

const WHY_US_BACKGROUNDS = [
  "/images/why-us/reliable-delivery.jpg",
  "/images/why-us/shipment-visibility.jpg",
  "/images/why-us/easy-tracking.jpg",
  "/images/why-us/customer-support.jpg",
];

function resolveWhyUsBackground(title: string, index: number): string {
  const lower = title.toLowerCase();
  if (lower.includes("reliab") || lower.includes("deliv")) {
    return WHY_US_BACKGROUNDS[0];
  }
  if (lower.includes("visib") || lower.includes("milest")) {
    return WHY_US_BACKGROUNDS[1];
  }
  if (lower.includes("track") || lower.includes("easy")) {
    return WHY_US_BACKGROUNDS[2];
  }
  if (lower.includes("support") || lower.includes("help")) {
    return WHY_US_BACKGROUNDS[3];
  }
  return WHY_US_BACKGROUNDS[index % WHY_US_BACKGROUNDS.length];
}

export function WhyChooseUsSection({
  onFocusTracking,
}: {
  onFocusTracking: () => void;
}) {
  const company = useCustomerCompany();
  const { content } = useWebsiteCms();
  const items = content.whyChooseItems ?? [];
  const count = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const activeItem = items[safeIndex];

  useEffect(() => {
    if (count <= 1 || isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [count, isPaused, prefersReducedMotion]);

  const ActiveIcon = activeItem
    ? getCmsIconComponent(activeItem.icon)
    : Clock;

  return (
    <section
      id="why-us"
      className="border-t border-black/[0.05] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Editorial Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <FadeIn className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {content.whyChooseEyebrow ||
                `Why Choose ${company.companyName || "Us"}`}
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              {content.whyChooseTitle}
            </h2>
            <p className="text-base leading-relaxed text-zinc-600">
              {content.whyChooseDescription}
            </p>
          </FadeIn>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onFocusTracking}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#151619] px-5 text-xs font-semibold text-white transition-colors hover:bg-accent"
            >
              {content.whyChooseCtaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/track-now"
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#FAF9F7] px-5 text-xs font-semibold text-charcoal transition-colors hover:border-zinc-300 hover:bg-zinc-100"
            >
              Track Now
            </Link>
          </div>
        </div>

        {/* Interactive Feature Spotlight + Selector List */}
        {items.length > 0 ? (
          <div
            className="mt-12 grid items-stretch gap-6 lg:grid-cols-12"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Left Large Spotlight Card */}
            <div className="lg:col-span-7">
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-black/[0.06] bg-[#FAF9F7] p-8 sm:p-10">
                {/* Matched Sunlit 3D Feature Background */}
                <AnimatePresence mode="wait">
                  {activeItem && activeItem.imageUrl !== null && activeItem.imageUrl !== "" ? (
                    <motion.div
                      key={`bg-${safeIndex}`}
                      aria-hidden="true"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="pointer-events-none absolute inset-0"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          activeItem.imageUrl
                            ? resolveServiceImageUrl(activeItem.imageUrl) ||
                              resolveWhyUsBackground(activeItem.title, safeIndex)
                            : resolveWhyUsBackground(activeItem.title, safeIndex)
                        }
                        alt=""
                        className="h-full w-full object-cover object-right"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#FAF9F7]/95 via-[#FAF9F7]/80 to-transparent sm:via-[#FAF9F7]/65" />
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <div className="relative z-10 h-1 w-16 rounded-full bg-accent" />

                <div className="relative z-10 my-auto py-8">
                  <AnimatePresence mode="wait">
                    {activeItem ? (
                      <motion.div
                        key={`${activeItem.title}-${safeIndex}`}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 12 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -12 }
                        }
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-5 sm:max-w-[60%]"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-black/[0.06] bg-white text-accent shadow-xs">
                            <ActiveIcon className="h-7 w-7" />
                          </div>
                          <span className="font-mono text-xs font-bold tracking-widest text-zinc-500">
                            0{safeIndex + 1} / 0{count}
                          </span>
                        </div>

                        <h3 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
                          {activeItem.title}
                        </h3>
                        <p className="text-base leading-relaxed text-zinc-700">
                          {activeItem.description}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>

                {/* Operational Trust Footer Strip */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-5 text-xs font-medium text-zinc-600">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 text-charcoal">
                      <Check className="h-3.5 w-3.5 text-accent" />
                      Guest Tracking Enabled
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-charcoal">
                      <Check className="h-3.5 w-3.5 text-accent" />
                      Timestamped Logs
                    </span>
                  </div>
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                  >
                    Explore Services
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Interactive Feature Tabs */}
            <div className="flex flex-col justify-between gap-3 lg:col-span-5">
              {items.map((item, idx) => {
                const Icon = getCmsIconComponent(item.icon);
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`group flex w-full cursor-pointer items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 ${
                      isActive
                        ? "border-accent/60 bg-white shadow-[0_12px_32px_rgba(20,21,24,0.06)]"
                        : "border-black/[0.06] bg-[#FAF9F7]/70 hover:border-zinc-300 hover:bg-white"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? "bg-accent text-white"
                          : "bg-white text-accent border border-black/[0.05]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold tracking-tight text-charcoal">
                          {item.title}
                        </h3>
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            isActive ? "text-accent" : "text-zinc-400"
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-600">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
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
              {content.contactSectionDescription ? (
                <p className="text-sm leading-relaxed text-zinc-600">
                  {content.contactSectionDescription}
                </p>
              ) : null}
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
                {content.contactCardBadge ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#00A0E3]/25 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                    <Headphones className="h-3.5 w-3.5" />
                    {content.contactCardBadge}
                  </div>
                ) : null}

                {content.contactCardTitle ? (
                  <h3 className="text-2xl font-bold tracking-tight text-charcoal">
                    {content.contactCardTitle}
                  </h3>
                ) : null}

                {content.contactCardDescription ? (
                  <p className="text-sm leading-relaxed text-zinc-600">
                    {content.contactCardDescription}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {company.supportPhone ? (
                    <a
                      href={`tel:${company.supportPhone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex h-12 min-w-[200px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#151619] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#27292F]"
                    >
                      <Phone className="h-4 w-4 text-accent" />
                      Call Dispatch Desk
                    </a>
                  ) : null}

                  {(() => {
                    const waUrl = buildWhatsAppUrl(
                      company.supportPhone,
                      company.companyName
                    );
                    return waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 min-w-[200px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(37,211,102,0.28)] transition-colors hover:bg-[#1EBE5B]"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        Chat on WhatsApp
                      </a>
                    ) : null;
                  })()}

                  {company.supportEmail ? (
                    <a
                      href={`mailto:${company.supportEmail}?subject=${encodeURIComponent(
                        `${company.companyName || "Courier"} Shipment Support Inquiry`
                      )}`}
                      className="inline-flex h-12 min-w-[200px] flex-1 items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                    >
                      <Mail className="h-4 w-4" />
                      Email Support Team
                    </a>
                  ) : null}

                  {!company.supportPhone && !company.supportEmail && company.isLoaded ? (
                    <Link
                      href="/track"
                      className="inline-flex h-12 min-w-[240px] items-center justify-center gap-2 rounded-2xl bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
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

                {content.contactCardLinkLabel ? (
                  <Link
                    href="/track"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal transition-colors hover:text-accent"
                  >
                    {content.contactCardLinkLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </div>
            </Card>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
