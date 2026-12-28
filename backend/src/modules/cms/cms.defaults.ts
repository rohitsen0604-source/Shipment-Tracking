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
    title: "Air Freight Delivery",
    slug: "air-freight-delivery",
    badge: "Priority Air Cargo",
    shortDescription:
      "Air freight delivery ensures fast shipment of goods by air with reliable logistics connecting you to destinations worldwide efficiently.",
    fullDescription:
      "Air freight delivery ensures fast shipment of goods by air. SKYPOST EXPRESS in Andheri East, Mumbai handles time-sensitive cargo with reliable logistics service, connecting you to destinations worldwide efficiently.",
    highlights: [
      "Time-sensitive air cargo dispatch",
      "Reliable global airport-to-door connections",
      "Full milestone tracking from Andheri East, Mumbai",
    ],
    estimatedTransit: "1–3 Business Days",
    imageUrl: "/images/services/air-freight.jpg",
    icon: "navigation",
    sortOrder: 1,
    isActive: true,
  },
  {
    title: "Bike Service",
    slug: "bike-service",
    badge: "Intra-City Express",
    shortDescription:
      "Quick courier delivery using two-wheelers for urgent parcels and documents within Mumbai.",
    fullDescription:
      "Bike service provides quick courier delivery using two-wheelers for urgent parcels within Mumbai. SKYPOST EXPRESS in Andheri East ensures your documents and small packages reach their destination swiftly.",
    highlights: [
      "Fast two-wheeler dispatch across Mumbai",
      "Ideal for urgent documents and small parcels",
      "Direct pickup & swift doorstep handover",
    ],
    estimatedTransit: "Same Day / Hours",
    imageUrl: "/images/services/bike-service.jpg",
    icon: "zap",
    sortOrder: 2,
    isActive: true,
  },
  {
    title: "Domestic Shipping",
    slug: "domestic-shipping",
    badge: "All-India Coverage",
    shortDescription:
      "Domestic shipping covers all major cities across India with secure handling and timely doorstep delivery.",
    fullDescription:
      "Domestic shipping by SKYPOST EXPRESS covers all major cities across India from Andheri East, Mumbai. We handle parcels of all sizes with secure handling and timely delivery to your recipient's doorstep.",
    highlights: [
      "Pan-India metro and regional city coverage",
      "Secure handling for parcels of all sizes",
      "Live online shipment tracking",
    ],
    estimatedTransit: "2–5 Business Days",
    imageUrl: "/images/services/domestic-courier.jpg",
    icon: "truck",
    sortOrder: 3,
    isActive: true,
  },
  {
    title: "Expedited Delivery",
    slug: "expedited-delivery",
    badge: "Time-Critical",
    shortDescription:
      "Expedited delivery gets your urgent shipments delivered faster with priority handling and accelerated transit.",
    fullDescription:
      "Expedited delivery gets your urgent shipments delivered faster. SKYPOST EXPRESS in Andheri East, Mumbai prioritizes your parcel with express handling and accelerated transit for time-critical needs.",
    highlights: [
      "Priority sorting and accelerated routing",
      "Dedicated dispatch coordination",
      "Reliable timeline commitments",
    ],
    estimatedTransit: "24–48 Hours",
    imageUrl: "/images/services/express-delivery.jpg",
    icon: "zap",
    sortOrder: 4,
    isActive: true,
  },
  {
    title: "Fragile Items",
    slug: "fragile-items",
    badge: "Special Care",
    shortDescription:
      "Protective packaging and gentle handling to ensure delicate shipments arrive safely at their destination.",
    fullDescription:
      "Fragile items require special care during transit. SKYPOST EXPRESS in Andheri East, Mumbai uses protective packaging and gentle handling to ensure delicate shipments arrive safely at their destination.",
    highlights: [
      "Cushioned protective packaging",
      "Gentle checkpoint-verified handling",
      "Safe transit for glassware, electronics & valuables",
    ],
    estimatedTransit: "Scheduled Safe Transit",
    imageUrl: "/images/services/parcel-transportation.jpg",
    icon: "shield-check",
    sortOrder: 5,
    isActive: true,
  },
  {
    title: "International Service",
    slug: "international-service",
    badge: "200+ Countries",
    shortDescription:
      "International service connects Mumbai to over 200 countries with seamless customs clearance and global shipping.",
    fullDescription:
      "International service connects Mumbai to over 200 countries. SKYPOST EXPRESS in Andheri East manages customs clearance and global shipping, making worldwide parcel delivery seamless for you.",
    highlights: [
      "Global reach across 200+ countries",
      "Customs clearance & export documentation support",
      "End-to-end international tracking",
    ],
    estimatedTransit: "3–7 Business Days",
    imageUrl: "/images/services/international-courier.jpg",
    icon: "globe",
    sortOrder: 6,
    isActive: true,
  },
  {
    title: "Legal Courier Services",
    slug: "legal-courier-services",
    badge: "Confidential Handling",
    shortDescription:
      "Strict security protocols for timely delivery of contracts, court papers, and legal correspondence.",
    fullDescription:
      "Legal courier services handle confidential documents with strict security protocols. SKYPOST EXPRESS in Andheri East, Mumbai ensures timely delivery of contracts, court papers, and legal correspondence.",
    highlights: [
      "Tamper-evident confidential document custody",
      "Priority delivery for contracts & court filings",
      "Timestamped handover confirmation",
    ],
    estimatedTransit: "Same Day / Next Day",
    imageUrl: "/images/why-us/reliable-delivery.jpg",
    icon: "shield-check",
    sortOrder: 7,
    isActive: true,
  },
  {
    title: "Medical Courier Services",
    slug: "medical-courier-services",
    badge: "Healthcare Logistics",
    shortDescription:
      "Proper handling standards for healthcare items including samples, medical reports, and supplies.",
    fullDescription:
      "Medical courier services transport healthcare items including samples, reports, and supplies. SKYPOST EXPRESS in Andheri East, Mumbai maintains proper handling standards for medical shipments.",
    highlights: [
      "Strict healthcare handling standards",
      "Fast dispatch for reports, samples & supplies",
      "Priority route monitoring",
    ],
    estimatedTransit: "Priority Express",
    imageUrl: "/images/why-us/customer-support.jpg",
    icon: "clock",
    sortOrder: 8,
    isActive: true,
  },
  {
    title: "Online Delivery Tracking",
    slug: "online-delivery-tracking",
    badge: "Live Visibility",
    shortDescription:
      "Monitor your shipment in real-time with live checkpoint updates from pickup to delivery.",
    fullDescription:
      "Online delivery tracking lets you monitor your shipment in real-time. SKYPOST EXPRESS in Andheri East, Mumbai provides live updates so you always know where your parcel is during transit.",
    highlights: [
      "Instant AWB tracking with zero login required",
      "Chronological hub-by-hub status updates",
      "QR code mobile tracking support",
    ],
    estimatedTransit: "24/7 Live Updates",
    imageUrl: "/images/why-us/shipment-visibility.jpg",
    icon: "navigation",
    sortOrder: 9,
    isActive: true,
  },
  {
    title: "Online Service",
    slug: "online-service",
    badge: "Digital Dispatch",
    shortDescription:
      "Book pickups, track parcels, and manage shipments digitally at your fingertips.",
    fullDescription:
      "Online service allows you to book pickups, track parcels, and manage shipments digitally. SKYPOST EXPRESS in Andheri East, Mumbai offers convenient web-based courier solutions at your fingertips.",
    highlights: [
      "Quick online enquiry & pickup scheduling",
      "Digital Air Waybill receipts & tracking",
      "Direct WhatsApp & phone dispatch support",
    ],
    estimatedTransit: "24/7 Online Access",
    imageUrl: "/images/why-us/easy-tracking.jpg",
    icon: "globe",
    sortOrder: 10,
    isActive: true,
  },
  {
    title: "Parcel Delivery",
    slug: "parcel-delivery",
    badge: "All Parcel Sizes",
    shortDescription:
      "Safe transportation and prompt delivery for packages of all sizes across India and internationally.",
    fullDescription:
      "Parcel delivery by SKYPOST EXPRESS handles packages of all sizes from Andheri East, Mumbai. We ensure safe transportation and prompt delivery to addresses across India and internationally.",
    highlights: [
      "Single envelopes to multi-box cartons",
      "Secure packaging and weight-verified booking",
      "Domestic & international doorstep delivery",
    ],
    estimatedTransit: "2–6 Business Days",
    imageUrl: "/images/services/parcel-transportation.jpg",
    icon: "package",
    sortOrder: 11,
    isActive: true,
  },
  {
    title: "DOMESTIC AND INTERNATIONAL",
    slug: "domestic-and-international",
    badge: "Complete Network",
    shortDescription:
      "Ship locally within India or globally with one reliable partner for all your delivery needs.",
    fullDescription:
      "SKYPOST EXPRESS offers both domestic and international courier solutions from Andheri East, Mumbai. Ship locally within India or globally with one reliable partner for all your delivery needs.",
    highlights: [
      "Unified domestic & international courier partner",
      "Personal and commercial shipping plans",
      "24/7 customer support from Andheri East, Mumbai",
    ],
    estimatedTransit: "Domestic & Global SLA",
    imageUrl: "/images/services/international-courier.jpg",
    icon: "globe",
    sortOrder: 12,
    isActive: true,
  },
  {
    title: "DOOR TO DOOR",
    slug: "door-to-door",
    badge: "Pickup to Doorstep",
    shortDescription:
      "Door-to-door service picks up from your location and delivers directly to the recipient.",
    fullDescription:
      "Door to door service picks up from your location and delivers directly to the recipient. SKYPOST EXPRESS in Andheri East, Mumbai handles the entire journey, making shipping completely hassle-free.",
    highlights: [
      "Convenient doorstep pickup from home or office",
      "End-to-end transit management",
      "Direct delivery to recipient address",
    ],
    estimatedTransit: "Door-to-Door SLA",
    imageUrl: "/images/services/domestic-courier.jpg",
    icon: "truck",
    sortOrder: 13,
    isActive: true,
  },
  {
    title: "IMPORT EXPORT",
    slug: "import-export",
    badge: "Cross-Border Trade",
    shortDescription:
      "Manage international trade shipments with smooth customs documentation for businesses and individuals.",
    fullDescription:
      "Import export services manage international trade shipments with customs documentation. SKYPOST EXPRESS in Andheri East, Mumbai simplifies cross-border logistics for businesses and individuals alike.",
    highlights: [
      "Commercial & sample import/export clearance",
      "Accurate invoice & customs documentation guidance",
      "Air and sea cross-border options",
    ],
    estimatedTransit: "Global Trade Transit",
    imageUrl: "/images/services/import-export.jpg",
    icon: "building",
    sortOrder: 14,
    isActive: true,
  },
  {
    title: "Same Day Delivery",
    slug: "same-day-delivery",
    badge: "Urgent Dispatch",
    shortDescription:
      "Rapid courier services ensuring your urgent parcel reaches its destination within hours.",
    fullDescription:
      "Same-day delivery ensures your parcel reaches its destination within hours. SKYPOST EXPRESS in Andheri East, Mumbai offers rapid courier services for urgent shipments across the city and nearby areas.",
    highlights: [
      "Same-day city and regional delivery",
      "Immediate pickup and direct routing",
      "Real-time status confirmation",
    ],
    estimatedTransit: "Same Day (Hours)",
    imageUrl: "/images/services/express-delivery.jpg",
    icon: "zap",
    sortOrder: 15,
    isActive: true,
  },
  {
    title: "Shipment Packing Service",
    slug: "shipment-packing-service",
    badge: "Safe Packaging",
    shortDescription:
      "Professional packaging materials and techniques to protect your items during transit.",
    fullDescription:
      "Shipment packing service provides professional packaging materials and techniques. SKYPOST EXPRESS in Andheri East, Mumbai protects your items with quality wrapping to prevent damage during transit.",
    highlights: [
      "Export-grade cartons, bubble wrap & cushioning",
      "Custom packing for delicate or irregular items",
      "Damage-prevention sealing and labeling",
    ],
    estimatedTransit: "Pre-Dispatch Packing",
    imageUrl: "/images/services/parcel-transportation.jpg",
    icon: "package",
    sortOrder: 16,
    isActive: true,
  },
  {
    title: "Ocean Sea Freight",
    slug: "ocean-sea-freight",
    badge: "Bulk Maritime Cargo",
    shortDescription:
      "Cost-effective maritime logistics for bulk cargo and heavy consignments across continents.",
    fullDescription:
      "Ocean sea freight moves large shipments cost-effectively across continents. SKYPOST EXPRESS in Andheri East, Mumbai coordinates maritime logistics for bulk cargo and heavy consignments worldwide.",
    highlights: [
      "Cost-effective bulk & heavy cargo shipping",
      "FCL / LCL sea freight coordination",
      "Port clearance & destination delivery",
    ],
    estimatedTransit: "Scheduled Sea Transit",
    imageUrl: "/images/services/ocean-sea-freight.jpg",
    icon: "building",
    sortOrder: 17,
    isActive: true,
  },
  {
    title: "Oversized Items Delivery",
    slug: "oversized-items-delivery",
    badge: "Heavy & Bulky Cargo",
    shortDescription:
      "Specialized transport for bulky packages that exceed standard dimensions domestically and abroad.",
    fullDescription:
      "Oversized items delivery handles bulky packages that exceed standard dimensions. SKYPOST EXPRESS in Andheri East, Mumbai arranges specialized transport for large shipments domestically and abroad.",
    highlights: [
      "Heavy & non-standard dimension handling",
      "Specialized carrier & pallet coordination",
      "Domestic and international oversized freight",
    ],
    estimatedTransit: "Custom Freight Schedule",
    imageUrl: "/images/services/business-logistics.jpg",
    icon: "truck",
    sortOrder: 18,
    isActive: true,
  },
  {
    title: "Supply Chain Consulting",
    slug: "supply-chain-consulting",
    badge: "Business Solutions",
    shortDescription:
      "Expert guidance to streamline shipping processes, optimize logistics operations, and reduce costs.",
    fullDescription:
      "Supply Chain Consulting optimizes your logistics operations for efficiency. SKYPOST EXPRESS in Andheri East, Mumbai provides expert guidance to streamline shipping processes and reduce costs.",
    highlights: [
      "Route & carrier optimization for businesses",
      "Cost-effective dispatch planning",
      "Dedicated commercial logistics advisory",
    ],
    estimatedTransit: "B2B Advisory",
    imageUrl: "/images/services/business-logistics.jpg",
    icon: "building",
    sortOrder: 19,
    isActive: true,
  },
  {
    title: "Vehicle Transport",
    slug: "vehicle-transport",
    badge: "Auto & Bike Carriers",
    shortDescription:
      "Specialized carriers to safely ship cars, bikes, and other vehicles domestically or internationally.",
    fullDescription:
      "Vehicle transport ships cars, bikes, and other vehicles safely. SKYPOST EXPRESS in Andheri East, Mumbai coordinates specialized carriers to relocate your vehicle domestically or internationally.",
    highlights: [
      "Dedicated car & two-wheeler carriers",
      "Safe loading, strapping & condition logging",
      "Domestic & international vehicle relocation",
    ],
    estimatedTransit: "Scheduled Carrier Transit",
    imageUrl: "/images/services/domestic-courier.jpg",
    icon: "truck",
    sortOrder: 20,
    isActive: true,
  },
  {
    title: "Temperature Controlled Delivery",
    slug: "temperature-controlled-delivery",
    badge: "Cold Chain",
    shortDescription:
      "Maintains specific climate conditions during transit for perishables and sensitive items.",
    fullDescription:
      "Temperature controlled delivery maintains specific climate conditions during transit. SKYPOST EXPRESS in Andheri East, Mumbai handles perishables and sensitive items requiring cold chain management.",
    highlights: [
      "Insulated cold-chain packaging & routing",
      "Careful transit for perishables & pharma",
      "Priority dispatch monitoring",
    ],
    estimatedTransit: "Priority Cold Chain",
    imageUrl: "/images/why-us/reliable-delivery.jpg",
    icon: "clock",
    sortOrder: 21,
    isActive: true,
  },
  {
    title: "Domestic Courier Service",
    slug: "domestic-courier-service",
    badge: "Nationwide Network",
    shortDescription:
      "Connects cities across India with secure handling and tracking throughout the journey.",
    fullDescription:
      "Domestic Courier Service connects cities across India from Andheri East, Mumbai. SKYPOST EXPRESS delivers documents and parcels nationwide with secure handling and tracking throughout the journey.",
    highlights: [
      "Documents & parcels across India",
      "Reliable hub-to-hub dispatch network",
      "End-to-end public AWB tracking",
    ],
    estimatedTransit: "2–5 Business Days",
    imageUrl: "/images/services/domestic-courier.jpg",
    icon: "truck",
    sortOrder: 22,
    isActive: true,
  },
  {
    title: "International Courier Service",
    slug: "international-courier-service",
    badge: "Worldwide Reach",
    shortDescription:
      "Ships to global destinations with customs, documentation, and reliable worldwide delivery.",
    fullDescription:
      "International Courier Service ships to global destinations from Andheri East, Mumbai. SKYPOST EXPRESS manages customs, documentation, and delivery to ensure your parcel reaches anywhere worldwide.",
    highlights: [
      "Door-to-door global parcel delivery",
      "Customs & export paperwork assistance",
      "Tracked international transit",
    ],
    estimatedTransit: "3–7 Business Days",
    imageUrl: "/images/services/international-courier.jpg",
    icon: "globe",
    sortOrder: 23,
    isActive: true,
  },
  {
    title: "Door to Door Delivery",
    slug: "door-to-door-delivery",
    badge: "Complete Convenience",
    shortDescription:
      "Eliminates drop-offs with direct pickup and delivery between sender and recipient addresses.",
    fullDescription:
      "Door to Door Delivery picks up and delivers directly between addresses. SKYPOST EXPRESS in Andheri East, Mumbai eliminates the need for drop-offs, providing complete convenience for your shipments.",
    highlights: [
      "No counter drop-offs required",
      "Direct pickup from sender doorstep",
      "Verified delivery at recipient address",
    ],
    estimatedTransit: "Door-to-Door SLA",
    imageUrl: "/images/services/parcel-transportation.jpg",
    icon: "package",
    sortOrder: 24,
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
  { label: "Posts", href: "/posts" },
  { label: "About Us", href: "/about" },
  { label: "Support", href: "/support" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Track Now", href: "/track-now" },
];

export interface CmsPrivacySectionItem {
  heading: string;
  body: string;
}

export const DEFAULT_PRIVACY_SECTIONS: CmsPrivacySectionItem[] = [
  {
    heading: "Information We Collect",
    body: "• Personal information you provide (such as name, email, phone number) when you contact us or sign up for services.\n• Non-personal information (such as browser type, IP address, pages visited) collected automatically through cookies or analytics tools.",
  },
  {
    heading: "How We Use Information",
    body: "We may use the information we collect to:\n• Provide, operate, and improve our website and services.\n• Respond to inquiries or customer support requests.\n• Send updates, offers, or marketing communications (you can opt out anytime).\n• Analyze website traffic and usage patterns.",
  },
  {
    heading: "Sharing of Information",
    body: "We do not sell, rent, or trade your personal information. We may share data only with trusted third parties who help us operate our website, comply with legal requirements, or protect our rights.",
  },
  {
    heading: "Cookies",
    body: "Our website may use cookies to enhance your browsing experience. You can adjust your browser settings to refuse cookies, but some features may not function properly.",
  },
  {
    heading: "Data Security",
    body: "We implement reasonable measures to protect your personal information. However, no method of transmission over the Internet is completely secure.",
  },
  {
    heading: "Your Rights",
    body: "You may request access, correction, or deletion of your personal data by contacting us through our Contact page (/contact).",
  },
  {
    heading: "Updates to This Policy",
    body: "We may update this Privacy Policy from time to time. Changes will be posted on this page with the updated effective date.",
  },
  {
    heading: "Contact Us",
    body: "If you have any questions about this Privacy Policy, please contact us at:\n• Phone: +91 7717508209\n• Address: Shop No. 14, Omkar Bhawan, Street No. 2, Koldungri, Near Jambo Darshan, Andheri East, Mumbai, Maharashtra, 400069",
  },
];

export const DEFAULT_POSTS_SEED = [
  {
    title:
      "Before arranging international courier services in Andheri East, Mumbai, check what paperwork your shipment requires",
    slug: "prepare-documents-before-export-shipping",
    category: "International Shipping",
    publishedDate: "December 27, 2026",
    excerpt:
      "A clear description of the contents and an accurate declared value help you prepare the right paperwork for smooth customs review.",
    content: [
      "Before arranging international courier services in Andheri East, Mumbai, check what paperwork your destination and shipment require. A clear description of the contents and an accurate declared value can help you prepare the right information for customs review.",
      "Requirements can vary by destination and by what you are sending. Commercial goods, samples, and personal items may need different supporting documents, so avoid assuming that paperwork used for a previous parcel will be enough. Some goods may also be restricted or require additional permissions.",
      "Before you contact a courier, have these details ready:",
      "• The destination country and recipient's complete details",
      "• A clear description and quantity of each item",
      "• The purpose of the shipment and its declared value",
      "• Any invoice or supporting documents available",
      "Check that names, quantities, and values are consistent across your documents. Contact Skypost Express Domestic & International Courier Service with your shipment details to confirm which documents to prepare for your destination.",
    ].join("\n\n"),
    sortOrder: 1,
    isPublished: true,
  },
  {
    title:
      "When choosing a courier service in Andheri East, Mumbai, check the expected delivery window first",
    slug: "how-timely-deliveries-build-trust",
    category: "Delivery Tips",
    publishedDate: "December 26, 2026",
    excerpt:
      "Setting realistic transit expectations helps personal senders and businesses plan around commitments with complete confidence.",
    content: [
      "When choosing a courier service in Andheri East, Mumbai, check the expected delivery window before promising a date to your customer. A realistic estimate gives both sides a clear expectation and helps avoid disappointment.",
      "A parcel that arrives when expected shows customers they can plan around your commitment. If it contains something needed for an event or a business deadline, timely dispatch directly protects your reputation and customer confidence.",
      "Before sending a parcel, use this quick reference:",
      "• Confirm the destination city, pincode, and full delivery address",
      "• Ask for the expected transit window based on Domestic or Express priority",
      "• Keep your AWB tracking number handy to monitor every milestone update",
    ].join("\n\n"),
    sortOrder: 2,
    isPublished: true,
  },
  {
    title:
      "Before contacting a courier service, keep your tracking number and booking details handy",
    slug: "get-clearer-answers-to-shipping-queries",
    category: "Customer Guide",
    publishedDate: "December 24, 2026",
    excerpt:
      "Having your AWB tracking ID ready allows our dispatch support team to identify your shipment and assist without unnecessary delay.",
    content: [
      "Before contacting a courier service in Andheri East, Mumbai, keep your tracking number and booking details handy. They help the support team identify your shipment and respond to your question without unnecessary back-and-forth.",
      "Responsive customer support is especially useful when a tracking update needs clarification or you want to confirm the next delivery step. Ask what the latest checkpoint means, whether any action is needed from the recipient, and when to expect final-mile handover.",
      "You can also enter your tracking number anytime on our Track Shipment page or message us directly on WhatsApp for quick assistance.",
    ].join("\n\n"),
    sortOrder: 3,
    isPublished: true,
  },
];
