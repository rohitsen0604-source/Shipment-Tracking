"use client";

import { ContactSection } from "@/components/home/HomeSections";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export default function ContactPage() {
  const company = useCustomerCompany();

  return (
    <CustomerLayout>
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <FadeIn className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Contact Us
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#151619] sm:text-5xl">
            Get in touch with {company.companyName || "our support team"}.
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
            Our operations and customer care desk is ready to help with
            consignment updates, delivery instructions, or business shipping
            inquiries.
          </p>
        </FadeIn>
      </section>

      <ContactSection />
    </CustomerLayout>
  );
}
