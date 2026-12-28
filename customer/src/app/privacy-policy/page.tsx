"use client";

import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { useWebsiteCms } from "@/components/providers/CmsProvider";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";

export default function PrivacyPolicyPage() {
  const { content, isLoaded } = useWebsiteCms();
  const company = useCustomerCompany();

  const sections = content.privacySections ?? [];

  return (
    <CustomerLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-1.5 text-xs text-zinc-500"
        >
          <Link href="/" className="hover:text-charcoal">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
          <span className="font-medium text-charcoal">
            {content.privacyPolicyTitle || "Privacy Policy"}
          </span>
        </nav>

        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
          <ShieldCheck className="h-4 w-4" />
          <span>Effective Date: {content.privacyEffectiveDate || "1st January, 2025"}</span>
        </div>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
          {content.privacyPolicyTitle || "Privacy Policy"}
        </h1>

        <p className="mt-4 text-base leading-relaxed text-zinc-600">
          {content.privacyIntro ||
            `${
              company.companyName || "Skypost Express"
            } values your privacy. This Privacy Policy explains how we collect, use, and protect your information when you visit our website or use our tracking and courier services.`}
        </p>

        {!isLoaded && sections.length === 0 ? (
          <div className="mt-8 space-y-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-border-subtle bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {sections.map((section, idx) => (
              <Card
                key={idx}
                className="rounded-2xl border-black/[0.06] bg-white p-6"
              >
                <h2 className="text-lg font-bold text-charcoal">
                  {section.heading}
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-zinc-600">
                  {section.body}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
