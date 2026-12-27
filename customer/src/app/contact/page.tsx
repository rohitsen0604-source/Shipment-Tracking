"use client";

import { EnquiryFormCard } from "@/components/contact/EnquiryFormCard";
import { ContactSection } from "@/components/home/HomeSections";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { useWebsiteCms } from "@/components/providers/CmsProvider";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export default function ContactPage() {
  const { content } = useWebsiteCms();

  return (
    <CustomerLayout>
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <FadeIn className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {content.contactPageEyebrow}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            {content.contactPageTitle}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
            {content.contactPageDescription}
          </p>
        </FadeIn>
      </section>

      <ContactSection />

      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
        <EnquiryFormCard source="contact" />
      </section>
    </CustomerLayout>
  );
}
