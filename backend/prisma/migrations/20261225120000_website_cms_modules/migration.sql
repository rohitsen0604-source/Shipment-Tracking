-- CreateTable
CREATE TABLE "website_content" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "heroEyebrow" TEXT NOT NULL DEFAULT 'Delivering a brighter tomorrow',
    "heroTitleLine1" TEXT NOT NULL DEFAULT 'Send',
    "heroTitleLine2" TEXT NOT NULL DEFAULT 'Anything.',
    "heroTitleAccent" TEXT NOT NULL DEFAULT 'Anywhere.',
    "heroDescription" TEXT NOT NULL DEFAULT 'Fast, reliable, and affordable delivery for individuals and businesses. From your doorstep to anywhere in the country.',
    "heroSearchPlaceholder" TEXT NOT NULL DEFAULT 'Enter tracking number',
    "heroStats" JSONB NOT NULL,
    "servicesEyebrow" TEXT NOT NULL DEFAULT 'Our Services',
    "servicesTitle" TEXT NOT NULL DEFAULT 'Courier solutions engineered for every parcel.',
    "servicesDescription" TEXT NOT NULL DEFAULT 'Whether sending a single priority envelope or coordinating daily commercial dispatches, every consignment moves with full visibility.',
    "howItWorksEyebrow" TEXT NOT NULL DEFAULT 'How It Works',
    "howItWorksTitle" TEXT NOT NULL DEFAULT 'From booking to verified delivery in four simple steps.',
    "howItWorksSubtitle" TEXT NOT NULL DEFAULT 'Transparent milestone tracking designed without registration friction.',
    "howItWorksSteps" JSONB NOT NULL,
    "whyChooseEyebrow" TEXT NOT NULL DEFAULT 'Why Choose Us',
    "whyChooseTitle" TEXT NOT NULL DEFAULT 'Built on precision, speed, and honest updates.',
    "whyChooseDescription" TEXT NOT NULL DEFAULT 'We remove guesswork from parcel delivery. Every checkpoint is logged by our dispatch team with location, date, time, and clear status context.',
    "whyChooseCtaLabel" TEXT NOT NULL DEFAULT 'Track a Consignment',
    "whyChooseItems" JSONB NOT NULL,
    "trackPageEyebrow" TEXT NOT NULL DEFAULT 'Live Consignment Lookup',
    "trackPageTitle" TEXT NOT NULL DEFAULT 'Track Your Shipment',
    "trackPageDescription" TEXT NOT NULL DEFAULT 'Enter your tracking number to check current delivery progress, expected arrival, and full milestone history.',
    "trackInputPlaceholder" TEXT NOT NULL DEFAULT 'Enter tracking number',
    "trackInstructions" JSONB NOT NULL,
    "servicesPageEyebrow" TEXT NOT NULL DEFAULT 'Courier & Logistics Services',
    "servicesPageTitle" TEXT NOT NULL DEFAULT 'Shipping solutions tailored for every consignment.',
    "servicesPageDescription" TEXT NOT NULL DEFAULT 'Structured domestic courier, express priority, business logistics, and standard parcel transportation with complete milestone transparency.',
    "servicesCtaTitle" TEXT NOT NULL DEFAULT 'Already have a tracking number?',
    "servicesCtaDescription" TEXT NOT NULL DEFAULT 'Check live status and checkpoint history in seconds—no sign-up needed.',
    "aboutEyebrow" TEXT NOT NULL DEFAULT 'About Us',
    "aboutTitle" TEXT NOT NULL DEFAULT 'Delivering clarity, speed, and accountability on every route.',
    "aboutMissionBody" TEXT NOT NULL DEFAULT 'We combine hands-on dispatch supervision with straightforward parcel tracking so senders and recipients always know where their shipment stands.',
    "aboutPillars" JSONB NOT NULL,
    "aboutCtaTitle" TEXT NOT NULL DEFAULT 'Check your shipment progress in seconds.',
    "aboutCtaButtonText" TEXT NOT NULL DEFAULT 'Track a Parcel',
    "supportPageEyebrow" TEXT NOT NULL DEFAULT 'Customer Support Center',
    "supportPageTitle" TEXT NOT NULL DEFAULT 'How can our team assist you today?',
    "supportPageDescription" TEXT NOT NULL DEFAULT 'Find instant answers on parcel tracking statuses, delivery timelines, or connect directly with our operations support desk.',
    "supportStatusGuide" JSONB NOT NULL,
    "contactPageEyebrow" TEXT NOT NULL DEFAULT 'Contact Us',
    "contactPageTitle" TEXT NOT NULL DEFAULT 'Get in touch with our support team.',
    "contactPageDescription" TEXT NOT NULL DEFAULT 'Our operations and customer care desk is ready to help with consignment updates, delivery instructions, or business shipping inquiries.',
    "contactSectionEyebrow" TEXT NOT NULL DEFAULT 'Customer Support',
    "contactSectionTitle" TEXT NOT NULL DEFAULT 'Questions about a shipment?',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "website_content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courier_services" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "badge" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "fullDescription" TEXT NOT NULL,
    "highlights" JSONB NOT NULL,
    "estimatedTransit" TEXT,
    "icon" TEXT NOT NULL DEFAULT 'truck',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "courier_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "website_faqs" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'support',
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "website_faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "courier_services_slug_key" ON "courier_services"("slug");

-- CreateIndex
CREATE INDEX "courier_services_isActive_sortOrder_idx" ON "courier_services"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "website_faqs_category_isActive_sortOrder_idx" ON "website_faqs"("category", "isActive", "sortOrder");
