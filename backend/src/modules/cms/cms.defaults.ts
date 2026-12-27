export interface CmsHeroStat {
  value: string;
  label: string;
}

export interface CmsStepItem {
  step: string;
  icon: string;
  title: string;
  description: string;
}

export interface CmsFeatureItem {
  icon: string;
  title: string;
  description: string;
  imageUrl?: string | null;
}

export interface CmsTrackInstructionItem {
  step: string;
  title: string;
  detail: string;
}

export interface CmsStatusGuideItem {
  label: string;
  detail: string;
}

export const DEFAULT_HERO_STATS: CmsHeroStat[] = [
  { value: "1M+", label: "Packages Delivered" },
  { value: "99%", label: "On-Time Delivery" },
  { value: "24/7", label: "Customer Support" },
];

export const DEFAULT_HOW_IT_WORKS_STEPS: CmsStepItem[] = [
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
];

export const DEFAULT_WHY_CHOOSE_ITEMS: CmsFeatureItem[] = [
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
];

export const DEFAULT_TRACK_INSTRUCTIONS: CmsTrackInstructionItem[] = [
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
];

export const DEFAULT_ABOUT_PILLARS: CmsFeatureItem[] = [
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
];

export const DEFAULT_SUPPORT_STATUS_GUIDE: CmsStatusGuideItem[] = [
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

export const DEFAULT_SERVICES_SEED = [
  {
    title: "Domestic Courier",
    slug: "domestic-courier",
    badge: "Nationwide Coverage",
    shortDescription:
      "Dependable city-to-city parcel delivery with scheduled hub transfers and verified doorstep handoff.",
    fullDescription:
      "Our core domestic courier lane connects major metros and regional hubs with predictable routing, standardized handling, and milestone accountability from booking counter to destination doorstep.",
    highlights: [
      "Doorstep pickup & destination delivery",
      "Hub-by-hub custody checkpoints",
      "Guest consignment tracking with zero sign-up",
    ],
    estimatedTransit: "2–5 Business Days",
    imageUrl: "/images/services/domestic-courier.jpg",
    icon: "truck",
    sortOrder: 1,
    isActive: true,
  },
  {
    title: "Express Delivery",
    slug: "express-delivery",
    badge: "Priority Transit",
    shortDescription:
      "Time-critical priority dispatch for urgent documents, sensitive packages, and fast regional commitments.",
    fullDescription:
      "Built for shipments that cannot wait. Express consignments receive priority hub sorting, expedited line-haul connections, and close dispatch supervision to meet urgent timelines.",
    highlights: [
      "Priority sorting & expedited dispatch",
      "Scheduled expected delivery dates",
      "Clear timestamped milestone updates",
    ],
    estimatedTransit: "24–48 Hours (Select Corridors)",
    imageUrl: "/images/services/express-delivery.jpg",
    icon: "zap",
    sortOrder: 2,
    isActive: true,
  },
  {
    title: "Business Logistics",
    slug: "business-logistics",
    badge: "Commercial Accounts",
    shortDescription:
      "Consistent commercial routing and streamlined consignment workflows for growing businesses.",
    fullDescription:
      "Designed for wholesalers, B2B suppliers, and growing retail brands shipping multi-package orders daily, complete with Air Waybill documentation, barcodes, and customer tracking URLs.",
    highlights: [
      "Multi-package commercial consignments",
      "Printable Air Waybill & 4x6 label support",
      "Dedicated dispatch coordination desk",
    ],
    estimatedTransit: "Scheduled SLA Routing",
    imageUrl: "/images/services/business-logistics.jpg",
    icon: "building",
    sortOrder: 3,
    isActive: true,
  },
  {
    title: "Parcel Transportation",
    slug: "parcel-transportation",
    badge: "End-to-End Custody",
    shortDescription:
      "Secure multi-box and standard parcel movement tracked chronologically across every checkpoint.",
    fullDescription:
      "Reliable surface and regional parcel transport tailored for standard cartons, samples, and commercial goods with declared-value logging and handling notes.",
    highlights: [
      "Handled by parcel count & actual weight",
      "Special handling instructions recorded at booking",
      "Direct recipient handover verification",
    ],
    estimatedTransit: "3–6 Business Days",
    imageUrl: "/images/services/parcel-transportation.jpg",
    icon: "package",
    sortOrder: 4,
    isActive: true,
  },
];

export const DEFAULT_FAQS_SEED = [
  {
    category: "tracking",
    question: "Do I need an account to track my shipment?",
    answer:
      "No. Customer tracking is completely public and registration-free. You only need a valid tracking number.",
    sortOrder: 1,
    isActive: true,
  },
  {
    category: "tracking",
    question: "What do the shipment statuses mean?",
    answer:
      "Shipments progress through Booked, Picked Up, In Transit, Arrived at Hub, Out for Delivery, and Delivered (or On Hold / Delivery Failed / Returned / Cancelled if an exception occurs).",
    sortOrder: 2,
    isActive: true,
  },
  {
    category: "tracking",
    question: "Why is my tracking number showing as not found?",
    answer:
      "Double-check that every letter, number, and hyphen matches your receipt. If the shipment was just booked, verify the code with the sender or our support desk.",
    sortOrder: 3,
    isActive: true,
  },
  {
    category: "support",
    question: "How can I update delivery instructions or inquire about a delay?",
    answer:
      "Keep your tracking number ready and reach out to our dispatch desk using the phone number or support email listed on the Support & Contact pages.",
    sortOrder: 4,
    isActive: true,
  },
  {
    category: "support",
    question: "How frequently do tracking milestones update?",
    answer:
      "Our tracking page checks automatically every 15 seconds while open, and you can also click Refresh Tracking anytime for an immediate status check.",
    sortOrder: 5,
    isActive: true,
  },
];

export interface CmsFooterLinkItem {
  label: string;
  href: string;
}

export const DEFAULT_FOOTER_QUICK_LINKS: CmsFooterLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Track", href: "/track" },
  { label: "Services", href: "/services" },
  { label: "About Us", href: "/about" },
  { label: "Support", href: "/support" },
  { label: "Contact", href: "/contact" },
  { label: "Track Now", href: "/track-now" },
];
