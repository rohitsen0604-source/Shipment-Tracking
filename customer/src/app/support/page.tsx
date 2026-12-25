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
import { ContactSection } from "@/components/home/HomeSections";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

const SUPPORT_FAQS = [
  {
    question: "How can I track my shipment?",
    answer:
      "Open the Track page, enter the tracking number shown on your dispatch receipt without extra spaces, and click Track Shipment. No customer registration or login is required.",
  },
  {
    question: "What do the different shipment statuses mean?",
    answer:
      "Shipments move through Booked, Picked Up, In Transit, Arrived at Hub, Out for Delivery, and Delivered. If an exception occurs, you may see On Hold, Delivery Failed, Returned, or Cancelled with a descriptive note.",
  },
  {
    question: "What should I do if my tracking number shows as not found?",
    answer:
      "Double-check every letter, digit, and hyphen against your Air Waybill receipt. If the shipment was just booked or you need confirmation, reach our dispatch desk using the phone or email contacts below.",
  },
  {
    question: "How often do shipment updates refresh?",
    answer:
      "Each tracking detail page checks automatically every 15 seconds while your browser tab is active, and you can click Refresh Tracking anytime for an immediate check.",
  },
];

const STATUS_GUIDE = [
  {
    label: "Booked / Picked Up",
    detail: "Shipment registered and collected from sender location.",
  },
  {
    label: "In Transit / Arrived at Hub",
    detail: "Moving between regional sorting centers along the route.",
  },
  {
    label: "Out for Delivery",
    detail: "Assigned to the destination branch for final doorstep delivery.",
  },
  {
    label: "Delivered / Exception",
    detail: "Completed delivery or recorded exception details with next steps.",
  },
];

export default function SupportPage() {
  const company = useCustomerCompany();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <CustomerLayout>
      {/* Support Hero Header */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <FadeIn className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Customer Support Center
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            How can {company.companyName || "our team"} assist you today?
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
            {company.defaultSupportMessage ||
              "Find instant answers on parcel tracking statuses, delivery timelines, or connect directly with our operations support desk."}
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
              {STATUS_GUIDE.map((item) => (
                <Card
                  key={item.label}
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
              {SUPPORT_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Card
                    key={faq.question}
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
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Live Configured Company Contact Options */}
      <ContactSection />
    </CustomerLayout>
  );
}
