"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ApiClientError } from "@/lib/api/client";
import { submitPublicEnquiry } from "@/lib/api/enquiries";

export interface EnquiryFormCardProps {
  source: "contact" | "support";
  heading?: string;
  subheading?: string;
}

export function EnquiryFormCard({
  source,
  heading = "Send an Enquiry",
  subheading = "Share your shipment details or question below. Our operations team will review and respond promptly.",
}: EnquiryFormCardProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (trimmedSubject.length < 3) {
      setError("Please enter a brief subject for your enquiry.");
      return;
    }
    if (trimmedMessage.length < 10) {
      setError("Please provide at least 10 characters in your message.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const res = await submitPublicEnquiry({
        name: trimmedName,
        email: trimmedEmail,
        phone: phone.trim() || undefined,
        trackingNumber: trackingNumber.trim().toUpperCase() || undefined,
        subject: trimmedSubject,
        message: trimmedMessage,
        source,
      });
      setSubmittedRef(res.enquiry.referenceCode);
      setName("");
      setEmail("");
      setPhone("");
      setTrackingNumber("");
      setSubject("");
      setMessage("");
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Unable to submit your enquiry right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="rounded-3xl border-black/[0.06] bg-white p-7 shadow-[0_16px_42px_rgba(20,21,24,0.05)] sm:p-9">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Online Enquiry
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-charcoal">
          {heading}
        </h2>
        <p className="text-sm text-zinc-600">{subheading}</p>
      </div>

      {submittedRef ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-emerald-900">
                Enquiry Submitted Successfully
              </p>
              <p className="text-xs text-emerald-800">
                Reference ID:{" "}
                <span className="font-mono font-bold">{submittedRef}</span>. Our
                support team has received your message.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="mt-2 inline-block cursor-pointer text-xs font-semibold text-emerald-900 underline"
              >
                Submit another enquiry
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`enq-name-${source}`}
              className="mb-1.5 block text-xs font-semibold text-charcoal"
            >
              Full Name <span className="text-accent">*</span>
            </label>
            <input
              id={`enq-name-${source}`}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-[#FAF9F7] px-3.5 text-sm text-charcoal outline-none transition-colors focus:border-accent focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`enq-email-${source}`}
              className="mb-1.5 block text-xs font-semibold text-charcoal"
            >
              Email Address <span className="text-accent">*</span>
            </label>
            <input
              id={`enq-email-${source}`}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-[#FAF9F7] px-3.5 text-sm text-charcoal outline-none transition-colors focus:border-accent focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`enq-phone-${source}`}
              className="mb-1.5 block text-xs font-semibold text-charcoal"
            >
              Phone Number (Optional)
            </label>
            <input
              id={`enq-phone-${source}`}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-[#FAF9F7] px-3.5 text-sm text-charcoal outline-none transition-colors focus:border-accent focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`enq-tracking-${source}`}
              className="mb-1.5 block text-xs font-semibold text-charcoal"
            >
              Tracking Number (Optional)
            </label>
            <input
              id={`enq-tracking-${source}`}
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. SM202612160001"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-[#FAF9F7] px-3.5 font-mono text-sm text-charcoal outline-none transition-colors placeholder:font-sans focus:border-accent focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`enq-subject-${source}`}
            className="mb-1.5 block text-xs font-semibold text-charcoal"
          >
            Subject <span className="text-accent">*</span>
          </label>
          <input
            id={`enq-subject-${source}`}
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Delivery inquiry, address update, or dispatch question"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-[#FAF9F7] px-3.5 text-sm text-charcoal outline-none transition-colors focus:border-accent focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor={`enq-message-${source}`}
            className="mb-1.5 block text-xs font-semibold text-charcoal"
          >
            Message <span className="text-accent">*</span>
          </label>
          <textarea
            id={`enq-message-${source}`}
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your question or shipment details..."
            className="w-full rounded-xl border border-zinc-200 bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-charcoal outline-none transition-colors focus:border-accent focus:bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-accent px-6 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(0,160,227,0.28)] transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {isSubmitting ? "Submitting Enquiry..." : "Submit Enquiry"}
        </button>
      </form>
    </Card>
  );
}
