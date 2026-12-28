"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  Headphones,
  MapPin,
  Navigation,
  Package,
  PackageCheck,
  Search,
  ShieldCheck,
  Truck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { fetchPublicCmsBundle } from "@/lib/api/cms";
import { resolveCustomerAssetUrl } from "@/lib/api/company";
import type {
  CourierServiceDto,
  PublicCmsBundle,
  WebsiteContentDto,
  WebsiteFaqDto,
  WebsitePostDto,
} from "@/types/cms";

export function resolveServiceImageUrl(
  imageUrl: string | null | undefined
): string | null {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("/images/")) return imageUrl;
  return resolveCustomerAssetUrl(imageUrl);
}

const CMS_ICON_MAP: Record<string, LucideIcon> = {
  truck: Truck,
  zap: Zap,
  building: Building2,
  package: Package,
  "package-check": PackageCheck,
  clock: Clock,
  "shield-check": ShieldCheck,
  globe: Globe,
  navigation: Navigation,
  search: Search,
  "map-pin": MapPin,
  "check-circle": CheckCircle2,
  eye: Eye,
  headphones: Headphones,
};

/** Maps CMS icon identifier strings to Lucide icon components. */
export function getCmsIconComponent(name: string): LucideIcon {
  return CMS_ICON_MAP[name] ?? Package;
}

const FALLBACK_CONTENT: WebsiteContentDto = {
  id: "default",
  heroEyebrow: "Delivering a brighter tomorrow",
  heroTitleLine1: "Send",
  heroTitleLine2: "Anything.",
  heroTitleAccent: "Anywhere.",
  heroDescription:
    "Fast, reliable, and affordable delivery for individuals and businesses. From your doorstep to anywhere in the country.",
  heroSearchPlaceholder: "Enter tracking number",
  heroStats: [
    { value: "1M+", label: "Packages Delivered" },
    { value: "99%", label: "On-Time Delivery" },
    { value: "24/7", label: "Customer Support" },
  ],
  servicesEyebrow: "Our Services",
  servicesTitle: "Shipping solutions built for every parcel",
  servicesDescription:
    "Precision handling and transparent tracking across every domestic and business route.",
  howItWorksEyebrow: "How It Works",
  howItWorksTitle: "Four transparent stages from booking to doorstep",
  howItWorksSubtitle:
    "Clear checkpoint logging at every operational transfer.",
  howItWorksSteps: [
    {
      step: "01",
      icon: "package-check",
      title: "Book Shipment",
      description:
        "Your parcel is registered at our dispatch desk with origin, destination, and delivery schedule.",
    },
    {
      step: "02",
      icon: "search",
      title: "Get Tracking ID",
      description:
        "Receive a unique consignment tracking number instantly—no customer registration required.",
    },
    {
      step: "03",
      icon: "map-pin",
      title: "Track Shipment",
      description:
        "Enter your tracking code anytime to view live checkpoint updates, locations, and timestamps.",
    },
    {
      step: "04",
      icon: "check-circle",
      title: "Receive Delivery",
      description:
        "Follow final-mile dispatch through confirmed handover at the destination address.",
    },
  ],
  whyChooseEyebrow: "Why Choose Us",
  whyChooseTitle: "Built around clarity, care, and dispatch discipline",
  whyChooseDescription:
    "We remove guesswork from parcel delivery. Every checkpoint is logged by our dispatch team with location, date, time, and clear status context.",
  whyChooseCtaLabel: "Track a Consignment",
  whyChooseItems: [
    {
      icon: "clock",
      title: "Reliable Delivery",
      description:
        "Consistent transit schedules and disciplined hub-to-hub dispatch execution.",
      imageUrl: "/images/why-us/reliable-delivery.jpg",
    },
    {
      icon: "eye",
      title: "Shipment Visibility",
      description:
        "Clear chronological milestones capturing status, location, date, and time.",
      imageUrl: "/images/why-us/shipment-visibility.jpg",
    },
    {
      icon: "shield-check",
      title: "Easy Tracking",
      description:
        "Instant guest tracking by consignment ID with zero sign-up barriers.",
      imageUrl: "/images/why-us/easy-tracking.jpg",
    },
    {
      icon: "headphones",
      title: "Customer Support",
      description:
        "Responsive dispatch coordination for delivery inquiries and assistance.",
      imageUrl: "/images/why-us/customer-support.jpg",
    },
  ],
  trackPageEyebrow: "Public Tracking Portal",
  trackPageTitle: "Track Your Shipment",
  trackPageDescription:
    "Enter the unique tracking number provided on your Air Waybill or booking confirmation. No account sign-in is needed.",
  trackInputPlaceholder: "Enter tracking number (e.g. SM202612160001)",
  trackInstructions: [
    {
      step: "01",
      title: "Locate Your Tracking Number",
      detail:
        "Find your unique consignment code on your Air Waybill receipt or booking confirmation.",
    },
    {
      step: "02",
      title: "Enter Without Spaces",
      detail:
        "Type the alphanumeric code and hyphens into the search box above and select Track Shipment.",
    },
    {
      step: "03",
      title: "Inspect Live Milestones",
      detail:
        "Review current status, expected delivery date, and chronological hub-by-hub updates immediately—no login needed.",
    },
  ],
  trackNowPageEyebrow: "Detailed Consignment Tracker",
  trackNowPageTitle: "Track Now",
  trackNowPageDescription:
    "Enter your consignment number below for an immediate, full-detail breakdown of current status, route progress, and chronological checkpoint logs.",
  trackNowInputPlaceholder: "Enter tracking number (e.g. SM202612160001)",
  servicesPageEyebrow: "Courier & Logistics Modules",
  servicesPageTitle: "Shipping solutions built for every parcel",
  servicesPageDescription:
    "Structured pickup, hub-to-hub routing, and transparent consignment visibility tailored for individual senders and enterprise dispatch teams.",
  servicesCtaTitle: "Already have a consignment code?",
  servicesCtaDescription:
    "Check live hub transfers and delivery milestones without logging in.",
  aboutEyebrow: "About Our Operations",
  aboutTitle: "Built around clarity, discipline, and parcel accountability.",
  aboutMissionBody:
    "We operate a modern courier and parcel management network designed to keep customers informed from booking to confirmed delivery without unnecessary complexity.",
  aboutVisionBody:
    "To set the benchmark for transparent, dependable parcel logistics where every sender and recipient has instant visibility from dispatch to doorstep.",
  aboutPillars: [
    {
      icon: "truck",
      title: "Precision Dispatch Operations",
      description:
        "Every parcel is verified at acceptance, assigned a collision-resistant tracking code, and monitored across each transit checkpoint.",
    },
    {
      icon: "shield-check",
      title: "Transparent Chain of Custody",
      description:
        "Customers receive clear, timestamped location and status logs without needing to create an account or log in.",
    },
    {
      icon: "globe",
      title: "Built for Individuals & Commerce",
      description:
        "From single time-critical envelopes to recurring business consignments, our dispatch network adapts to your delivery cadence.",
    },
  ],
  aboutCtaTitle: "Track an active consignment right away",
  aboutCtaButtonText: "Go to Tracking",
  supportPageEyebrow: "Customer Care",
  supportPageTitle: "Shipment Support & Help Center",
  supportPageDescription:
    "Get answers about tracking milestones, expected delivery timelines, or connect directly with our dispatch coordination desk.",
  supportStatusGuide: [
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
  ],
  contactPageEyebrow: "Get in Touch",
  contactPageTitle: "Contact Our Dispatch Desk",
  contactPageDescription:
    "Reach our support team directly via phone or email for active shipment inquiries, pickup coordination, or delivery assistance.",
  contactSectionEyebrow: "Customer Support",
  contactSectionTitle: "Questions about a shipment?",
  contactSectionDescription:
    "Reach our dispatch coordination team directly by phone or email for parcel inquiries and delivery assistance.",
  contactCardBadge: "Direct Operations Assistance",
  contactCardTitle: "Connect directly with our support team",
  contactCardDescription:
    "Keep your AWB tracking number handy when reaching out so our operations team can verify the latest transit checkpoint immediately.",
  contactCardLinkLabel: "Track a Parcel First",
  footerDescription: "",
  footerNote: "24/7 Parcel Tracking · Operations Support",
  footerCopyright: "",
  footerQuickLinksTitle: "Quick Links",
  footerContactTitle: "Contact Information",
  footerQuickLinks: [
    { label: "Home", href: "/" },
    { label: "Track", href: "/track" },
    { label: "Services", href: "/services" },
    { label: "About Us", href: "/about" },
    { label: "Support", href: "/support" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Track Now", href: "/track-now" },
  ],
  postsPageEyebrow: "Latest Posts & Updates",
  postsPageTitle: "Courier Insights, Updates & Guides",
  postsPageDescription:
    "Fresh stories, shipping checklists, and service updates straight from Skypost Express.",
  privacyPolicyTitle: "Privacy Policy",
  privacyEffectiveDate: "1st January, 2025",
  privacyIntro:
    "Skypost Express Domestic & International Courier Service values your privacy. This Privacy Policy explains how we collect, use, and protect your information when you visit our website or use our tracking and courier services.",
  privacySections: [],
  createdAt: "",
  updatedAt: "",
};

export interface CmsContextValue {
  content: WebsiteContentDto;
  services: CourierServiceDto[];
  faqs: WebsiteFaqDto[];
  posts: WebsitePostDto[];
  isLoaded: boolean;
  hasRemoteData: boolean;
  refreshCms: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue>({
  content: FALLBACK_CONTENT,
  services: [],
  faqs: [],
  posts: [],
  isLoaded: false,
  hasRemoteData: false,
  refreshCms: async () => {},
});

export function CmsProvider({ children }: { children: ReactNode }) {
  const [bundle, setBundle] = useState<PublicCmsBundle | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadCms = useCallback(async () => {
    try {
      const data = await fetchPublicCmsBundle();
      setBundle(data);
    } catch {
      // Keep graceful defaults if backend is temporarily unreachable
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadCms();
  }, [loadCms]);

  const value = useMemo<CmsContextValue>(() => {
    return {
      content: bundle?.content ?? FALLBACK_CONTENT,
      services: bundle?.services ?? [],
      faqs: bundle?.faqs ?? [],
      posts: bundle?.posts ?? [],
      isLoaded,
      hasRemoteData: Boolean(bundle),
      refreshCms: loadCms,
    };
  }, [bundle, isLoaded, loadCms]);

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useWebsiteCms(): CmsContextValue {
  return useContext(CmsContext);
}
