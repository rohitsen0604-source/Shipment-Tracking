"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import {
  getCmsIconComponent,
  useWebsiteCms,
} from "@/components/providers/CmsProvider";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export default function AboutPage() {
  const company = useCustomerCompany();
  const { content } = useWebsiteCms();
  const pillars = content.aboutPillars ?? [];

  return (
    <CustomerLayout>
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <FadeIn className="max-w-3xl space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {content.aboutEyebrow || `About ${company.companyName || "Us"}`}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            {content.aboutTitle}
          </h1>
          <p className="text-base leading-relaxed text-zinc-600">
            {content.aboutMissionBody ||
              company.description ||
              "We combine hands-on dispatch supervision with straightforward parcel tracking so senders and recipients always know where their shipment stands."}
          </p>
          {content.aboutVisionBody ? (
            <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Our Vision
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {content.aboutVisionBody}
              </p>
            </div>
          ) : null}
        </FadeIn>

        {company.isLoaded &&
        (company.headquarters || company.businessHours || company.supportPhone) ? (
          <FadeIn delay={0.04} className="mt-8">
            <div className="grid gap-4 sm:grid-cols-3">
              {company.headquarters ? (
                <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-4 py-3.5">
                  <MapPin className="h-4 w-4 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-zinc-400">
                      Operations Hub
                    </p>
                    <p className="truncate text-xs font-semibold text-charcoal">
                      {company.headquarters}
                    </p>
                  </div>
                </div>
              ) : null}
              {company.businessHours ? (
                <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-4 py-3.5">
                  <Clock className="h-4 w-4 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-zinc-400">
                      Operating Hours
                    </p>
                    <p className="truncate text-xs font-semibold text-charcoal">
                      {company.businessHours}
                    </p>
                  </div>
                </div>
              ) : null}
              {company.supportPhone ? (
                <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-4 py-3.5">
                  <Phone className="h-4 w-4 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-zinc-400">
                      Dispatch Support
                    </p>
                    <p className="truncate text-xs font-semibold text-charcoal">
                      {company.supportPhone}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </FadeIn>
        ) : null}

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = getCmsIconComponent(pillar.icon);
            return (
              <FadeIn key={`${pillar.title}-${idx}`} delay={idx * 0.06}>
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
                {content.aboutCtaTitle}
              </h2>
            </div>

            <Link
              href="/track"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              {content.aboutCtaButtonText}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </FadeIn>
      </section>
    </CustomerLayout>
  );
}
