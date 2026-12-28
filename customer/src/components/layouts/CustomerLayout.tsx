"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { buildWhatsAppUrl, WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useWebsiteCms } from "@/components/providers/CmsProvider";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { cn } from "@/lib/utils";

export interface CustomerLayoutProps {
  children: ReactNode;
  onTrackCtaClick?: () => void;
  overlayHeader?: boolean;
}

const CUSTOMER_NAV = [
  { label: "Home", href: "/" },
  { label: "Track", href: "/track" },
  { label: "Services", href: "/services" },
  { label: "About Us", href: "/about" },
  { label: "Support", href: "/support" },
  { label: "Posts", href: "/posts" },
];

export function CustomerLayout({
  children,
  onTrackCtaClick,
  overlayHeader = false,
}: CustomerLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const company = useCustomerCompany();
  const { content } = useWebsiteCms();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const activeSocials = [
    { label: "LinkedIn", url: company.socialLinks?.linkedin },
    { label: "Instagram", url: company.socialLinks?.instagram },
    { label: "Facebook", url: company.socialLinks?.facebook },
    { label: "X", url: company.socialLinks?.x },
  ].filter(
    (s): s is { label: string; url: string } =>
      typeof s.url === "string" &&
      (s.url.startsWith("https://") || s.url.startsWith("http://"))
  );

  const whatsappUrl = buildWhatsAppUrl(
    company.supportPhone,
    company.companyName
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F7F5F2] text-charcoal">
      {/* Floating White Pill Navigation Bar */}
      <header
        className={cn(
          "pointer-events-none inset-x-0 top-0 z-40 px-4 pt-4 transition-all duration-200 sm:px-6 sm:pt-5 lg:px-8",
          overlayHeader ? "absolute" : "sticky"
        )}
      >
        <div
          className={cn(
            "pointer-events-auto mx-auto flex h-14 max-w-[1140px] items-center justify-between rounded-full border bg-white/95 px-4 backdrop-blur-sm transition-all duration-200 sm:h-[58px] sm:px-7",
            scrolled
              ? "border-black/[0.08] shadow-[0_12px_36px_rgba(20,21,24,0.1)]"
              : "border-black/[0.04] shadow-[0_8px_32px_rgba(20,21,24,0.06)]"
          )}
        >
          <BrandLogo variant="light" size="md" appearance="wordmark-dot" showTagline href="/" />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {CUSTOMER_NAV.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-1.5 text-[13px] font-medium transition-colors",
                    isActive
                      ? "font-semibold text-[#151619]"
                      : "text-zinc-600 hover:text-[#151619]"
                  )}
                >
                  {item.label}
                  {isActive && !prefersReducedMotion ? (
                    <motion.span
                      layoutId="customer-nav-active"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-accent"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ) : isActive ? (
                    <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-accent" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              href="/contact"
              className="inline-flex h-9 items-center rounded-full border border-zinc-200/80 bg-[#FAF9F7] px-4 text-xs font-medium text-[#151619] transition-colors hover:bg-zinc-100"
            >
              Contact
            </Link>
            {onTrackCtaClick ? (
              <button
                type="button"
                onClick={onTrackCtaClick}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#151619] px-5 text-xs font-medium text-white transition-colors hover:bg-[#27292F]"
              >
                Track Now
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                href="/track-now"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#151619] px-5 text-xs font-medium text-white transition-colors hover:bg-[#27292F]"
              >
                Track Now
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 text-charcoal transition-colors hover:bg-surface-muted lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Mobile Floating Dropdown + Backdrop */}
        <AnimatePresence>
          {mobileMenuOpen ? (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setMobileMenuOpen(false)}
                className="pointer-events-auto fixed inset-0 -z-10 bg-charcoal/25 backdrop-blur-[2px] lg:hidden"
              />
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto mx-auto mt-2 max-w-[1140px] rounded-3xl border border-black/[0.06] bg-white p-5 shadow-[0_20px_48px_rgba(20,21,24,0.12)] lg:hidden"
              >
                <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                  {CUSTOMER_NAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-[#FAF9F7] hover:text-charcoal"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div className="mt-4 flex flex-col gap-2.5 border-t border-zinc-100 pt-4 sm:flex-row">
                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-zinc-200 bg-[#FAF9F7] px-4 text-xs font-semibold text-charcoal transition-colors hover:bg-zinc-100"
                  >
                    Contact
                  </Link>
                  <Link
                    href="/track-now"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onTrackCtaClick?.();
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#151619] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#27292F]"
                  >
                    Track Now
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>
      </header>

      <main className="flex-1">{children}</main>

      {/* Architectural Footer */}
      <footer className="border-t border-black/[0.06] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <BrandLogo
                variant="light"
                size="md"
                appearance="wordmark-dot"
                showTagline
                href="/"
              />
              {!company.isLoaded ? (
                <div className="space-y-2 pt-1">
                  <div className="h-3.5 w-64 animate-pulse rounded bg-zinc-200" />
                  <div className="h-3 w-44 animate-pulse rounded bg-zinc-200/70" />
                </div>
              ) : (
                <>
                  {content.footerDescription || company.description ? (
                    <p className="max-w-sm text-sm leading-relaxed text-zinc-500">
                      {content.footerDescription || company.description}
                    </p>
                  ) : null}
                  {company.headquarters ? (
                    <p className="text-xs text-zinc-400">
                      {company.headquarters}
                    </p>
                  ) : null}
                </>
              )}
            </div>

            <div className="space-y-3 md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                {content.footerQuickLinksTitle || "Quick Links"}
              </h3>
              <ul className="space-y-2 text-sm text-zinc-600">
                {(content.footerQuickLinks &&
                content.footerQuickLinks.length > 0
                  ? content.footerQuickLinks
                  : [
                      ...CUSTOMER_NAV.map((item) => ({
                        label: item.label,
                        href: item.href,
                      })),
                      { label: "Contact", href: "/contact" },
                      { label: "Privacy Policy", href: "/privacy-policy" },
                      { label: "Track Now", href: "/track-now" },
                    ]
                ).map((item, idx) => {
                  const isExternal = /^https?:\/\//i.test(item.href);
                  return (
                    <li key={`${item.href}-${idx}`}>
                      {isExternal ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-colors hover:text-charcoal"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="transition-colors hover:text-charcoal"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-3 md:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                {content.footerContactTitle || "Contact Information"}
              </h3>
              <div className="space-y-1.5 text-sm text-zinc-600">
                {!company.isLoaded ? (
                  <div className="space-y-2">
                    <div className="h-3.5 w-48 animate-pulse rounded bg-zinc-200" />
                    <div className="h-3.5 w-36 animate-pulse rounded bg-zinc-200/70" />
                  </div>
                ) : (
                  <>
                    {company.supportEmail ? (
                      <p className="break-all">{company.supportEmail}</p>
                    ) : null}
                    {company.supportPhone ? (
                      <p>{company.supportPhone}</p>
                    ) : null}
                    {whatsappUrl ? (
                      <div className="pt-1">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366]/10 px-2.5 py-1 text-xs font-semibold text-[#128C7E] transition-colors hover:bg-[#25D366]/20"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                          Chat on WhatsApp
                        </a>
                      </div>
                    ) : null}
                    {company.businessHours ? (
                      <p className="text-xs text-zinc-500">
                        {company.businessHours}
                      </p>
                    ) : null}
                    {!company.supportEmail &&
                    !company.supportPhone &&
                    !company.businessHours ? (
                      <p className="text-xs text-zinc-400">
                        Support channels can be configured in Company Settings.
                      </p>
                    ) : null}
                  </>
                )}
              </div>
              {activeSocials.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-2">
                  {activeSocials.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-lg border border-border-subtle bg-canvas px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-charcoal hover:text-charcoal"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              ) : null}
              {content.footerNote ? (
                <p className="pt-1 text-xs text-zinc-400">
                  {content.footerNote}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-100 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center">
            <span>
              {content.footerCopyright ||
                `© ${new Date().getUTCFullYear()} ${
                  company.companyName || "Courier Services"
                }. All rights reserved.`}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/privacy-policy"
                className="transition-colors hover:text-charcoal"
              >
                Privacy Policy
              </Link>
              {company.tagline ? <span>{company.tagline}</span> : null}
            </div>
          </div>
        </div>
      </footer>

      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="fixed right-5 bottom-5 z-40 inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] transition-transform duration-200 hover:scale-105 hover:bg-[#1EBE5B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:right-6 sm:bottom-6"
        >
          <WhatsAppIcon className="h-6 w-6" />
        </a>
      ) : null}
    </div>
  );
}
