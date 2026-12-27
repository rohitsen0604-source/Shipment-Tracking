"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import { EnquiryFormCard } from "@/components/contact/EnquiryFormCard";
import { ContactSection } from "@/components/home/HomeSections";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { useWebsiteCms } from "@/components/providers/CmsProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export default function SupportPage() {
  const { content, faqs, isLoaded } = useWebsiteCms();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const statusGuide = content.supportStatusGuide ?? [];
  const filteredFaqs = faqs.filter(
    (f) => f.isActive && (f.category === "support" || f.category === "general")
  );
  const displayFaqs =
    filteredFaqs.length > 0
      ? filteredFaqs
      : faqs.filter((f) => f.isActive);

  return (
    <CustomerLayout>
      {/* Support Hero Header */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <FadeIn className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {content.supportPageEyebrow}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            {content.supportPageTitle}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
            {content.supportPageDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/track"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              <Search className="h-3.5 w-3.5" />
              Track a Consignment
            </Link>
            <Link
              href="/services"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-subtle bg-white px-6 text-xs font-semibold text-charcoal transition-colors hover:bg-surface-muted"
            >
              Explore Services
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </FadeIn>
      </section>

      {/* Status Reference + FAQs */}
      <section className="border-t border-black/[0.05] bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
              <ShieldCheck className="h-4 w-4" />
              Milestone Guide
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal">
              Understanding Tracking Statuses
            </h2>
            <div className="space-y-3 pt-1">
              {statusGuide.map((item, idx) => (
                <Card
                  key={`${item.label}-${idx}`}
                  className="rounded-2xl border-black/[0.06] bg-[#FAF9F7] p-4"
                >
                  <p className="text-xs font-bold text-charcoal">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                    {item.detail}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
              <HelpCircle className="h-4 w-4" />
              Frequently Asked Questions
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal">
              Quick Answers for Senders &amp; Recipients
            </h2>

            <div className="space-y-3 pt-1">
              {!isLoaded ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-14 animate-pulse rounded-2xl border border-black/[0.06] bg-[#FAF9F7]"
                  />
                ))
              ) : displayFaqs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-200 bg-[#FAF9F7] p-6 text-center text-sm text-zinc-500">
                  No support FAQs published yet.
                </div>
              ) : (
                displayFaqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <Card
                      key={faq.id}
                      padded={false}
                      className="overflow-hidden rounded-2xl border-black/[0.06] bg-[#FAF9F7]"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-charcoal transition-colors hover:bg-zinc-100/70"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-accent" : ""
                          }`}
                        />
                      </button>
                      {isOpen ? (
                        <div className="border-t border-zinc-200/70 bg-white px-5 py-4 text-sm leading-relaxed text-zinc-600">
                          {faq.answer}
                        </div>
                      ) : null}
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Live Configured Company Contact Options */}
      <ContactSection />

      {/* Support Enquiry Submission */}
      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
        <EnquiryFormCard
          source="support"
          heading="Submit a Support Enquiry"
          subheading="Need help with an active shipment or delivery milestone? Send a message directly to our support team."
        />
      </section>
    </CustomerLayout>
  );
}
