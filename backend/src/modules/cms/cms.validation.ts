import { z } from "zod";

const requiredTrimmed = (min: number, max: number, label: string) =>
  z
    .string({ required_error: `${label} is required.` })
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} cannot exceed ${max} characters.`);

const heroStatSchema = z.object({
  value: requiredTrimmed(1, 30, "Stat value"),
  label: requiredTrimmed(2, 60, "Stat label"),
});

const stepItemSchema = z.object({
  step: requiredTrimmed(1, 10, "Step number"),
  icon: z.string().trim().min(1).max(40).default("package-check"),
  title: requiredTrimmed(2, 80, "Step title"),
  description: requiredTrimmed(4, 300, "Step description"),
});

const featureItemSchema = z.object({
  icon: z.string().trim().min(1).max(40).default("shield-check"),
  title: requiredTrimmed(2, 80, "Card title"),
  description: requiredTrimmed(4, 350, "Card description"),
  imageUrl: z
    .string()
    .trim()
    .max(500, "Image URL cannot exceed 500 characters.")
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/images/") ||
        val.startsWith("/api/") ||
        /^https?:\/\/.+/i.test(val),
      "Image URL must be a valid https:// URL or /images/ path."
    )
    .nullable()
    .optional(),
});

const trackInstructionSchema = z.object({
  step: requiredTrimmed(1, 10, "Instruction step"),
  title: requiredTrimmed(2, 80, "Instruction title"),
  detail: requiredTrimmed(4, 350, "Instruction detail"),
});

const statusGuideItemSchema = z.object({
  label: requiredTrimmed(2, 80, "Status group label"),
  detail: requiredTrimmed(4, 300, "Status explanation"),
});

const footerLinkItemSchema = z.object({
  label: requiredTrimmed(1, 50, "Link label"),
  href: requiredTrimmed(1, 200, "Link URL"),
});

const privacySectionItemSchema = z.object({
  heading: requiredTrimmed(2, 120, "Section heading"),
  body: requiredTrimmed(4, 2500, "Section body"),
});

export const updateWebsiteContentSchema = z.object({
  heroEyebrow: requiredTrimmed(2, 100, "Hero eyebrow").optional(),
  heroTitleLine1: requiredTrimmed(1, 60, "Hero title line 1").optional(),
  heroTitleLine2: requiredTrimmed(1, 60, "Hero title line 2").optional(),
  heroTitleAccent: requiredTrimmed(1, 60, "Hero title accent").optional(),
  heroDescription: requiredTrimmed(10, 400, "Hero description").optional(),
  heroSearchPlaceholder: requiredTrimmed(2, 80, "Hero search placeholder").optional(),
  heroStats: z.array(heroStatSchema).min(1).max(4).optional(),

  servicesEyebrow: requiredTrimmed(2, 80, "Services eyebrow").optional(),
  servicesTitle: requiredTrimmed(4, 160, "Services heading").optional(),
  servicesDescription: requiredTrimmed(10, 450, "Services description").optional(),

  howItWorksEyebrow: requiredTrimmed(2, 80, "How It Works eyebrow").optional(),
  howItWorksTitle: requiredTrimmed(4, 160, "How It Works heading").optional(),
  howItWorksSubtitle: requiredTrimmed(4, 250, "How It Works subtitle").optional(),
  howItWorksSteps: z.array(stepItemSchema).min(1).max(6).optional(),

  whyChooseEyebrow: requiredTrimmed(2, 80, "Why Choose eyebrow").optional(),
  whyChooseTitle: requiredTrimmed(4, 160, "Why Choose heading").optional(),
  whyChooseDescription: requiredTrimmed(10, 450, "Why Choose description").optional(),
  whyChooseCtaLabel: requiredTrimmed(2, 60, "Why Choose CTA label").optional(),
  whyChooseItems: z.array(featureItemSchema).min(1).max(6).optional(),

  trackPageEyebrow: requiredTrimmed(2, 80, "Track page eyebrow").optional(),
  trackPageTitle: requiredTrimmed(4, 140, "Track page title").optional(),
  trackPageDescription: requiredTrimmed(10, 400, "Track page description").optional(),
  trackInputPlaceholder: requiredTrimmed(2, 80, "Track input placeholder").optional(),
  trackInstructions: z.array(trackInstructionSchema).min(1).max(6).optional(),

  trackNowPageEyebrow: requiredTrimmed(2, 80, "Track Now eyebrow").optional(),
  trackNowPageTitle: requiredTrimmed(2, 140, "Track Now title").optional(),
  trackNowPageDescription: requiredTrimmed(10, 400, "Track Now description").optional(),
  trackNowInputPlaceholder: requiredTrimmed(2, 80, "Track Now input placeholder").optional(),

  servicesPageEyebrow: requiredTrimmed(2, 80, "Services page eyebrow").optional(),
  servicesPageTitle: requiredTrimmed(4, 160, "Services page title").optional(),
  servicesPageDescription: requiredTrimmed(10, 450, "Services page description").optional(),
  servicesCtaTitle: requiredTrimmed(4, 140, "Services CTA title").optional(),
  servicesCtaDescription: requiredTrimmed(4, 300, "Services CTA description").optional(),

  aboutEyebrow: requiredTrimmed(2, 80, "About eyebrow").optional(),
  aboutTitle: requiredTrimmed(4, 160, "About heading").optional(),
  aboutMissionBody: requiredTrimmed(10, 800, "About mission body").optional(),
  aboutVisionBody: requiredTrimmed(10, 800, "About vision body").optional(),
  aboutPillars: z.array(featureItemSchema).min(1).max(6).optional(),
  aboutCtaTitle: requiredTrimmed(4, 140, "About CTA title").optional(),
  aboutCtaButtonText: requiredTrimmed(2, 60, "About CTA button text").optional(),

  supportPageEyebrow: requiredTrimmed(2, 80, "Support page eyebrow").optional(),
  supportPageTitle: requiredTrimmed(4, 160, "Support page title").optional(),
  supportPageDescription: requiredTrimmed(10, 450, "Support page description").optional(),
  supportStatusGuide: z.array(statusGuideItemSchema).min(1).max(8).optional(),

  contactPageEyebrow: requiredTrimmed(2, 80, "Contact page eyebrow").optional(),
  contactPageTitle: requiredTrimmed(4, 160, "Contact page title").optional(),
  contactPageDescription: requiredTrimmed(10, 450, "Contact page description").optional(),
  contactSectionEyebrow: requiredTrimmed(2, 80, "Contact section eyebrow").optional(),
  contactSectionTitle: requiredTrimmed(4, 160, "Contact section title").optional(),
  contactSectionDescription: z.string().trim().max(500).optional(),
  contactCardBadge: z.string().trim().max(80).optional(),
  contactCardTitle: z.string().trim().max(160).optional(),
  contactCardDescription: z.string().trim().max(500).optional(),
  contactCardLinkLabel: z.string().trim().max(80).optional(),
  footerDescription: z.string().trim().max(400).optional(),
  footerNote: z.string().trim().max(160).optional(),
  footerCopyright: z.string().trim().max(200).optional(),
  footerQuickLinksTitle: z.string().trim().max(80).optional(),
  footerContactTitle: z.string().trim().max(80).optional(),
  footerQuickLinks: z.array(footerLinkItemSchema).max(12).nullable().optional(),

  postsPageEyebrow: requiredTrimmed(2, 80, "Posts page eyebrow").optional(),
  postsPageTitle: requiredTrimmed(4, 160, "Posts page title").optional(),
  postsPageDescription: requiredTrimmed(10, 450, "Posts page description").optional(),

  privacyPolicyTitle: requiredTrimmed(2, 120, "Privacy Policy title").optional(),
  privacyEffectiveDate: requiredTrimmed(2, 80, "Privacy Effective Date").optional(),
  privacyIntro: requiredTrimmed(10, 1200, "Privacy Policy intro").optional(),
  privacySections: z.array(privacySectionItemSchema).max(20).nullable().optional(),
});

export type UpdateWebsiteContentInput = z.infer<
  typeof updateWebsiteContentSchema
>;

const ALLOWED_SERVICE_ICONS = new Set([
  "truck",
  "zap",
  "building",
  "package",
  "clock",
  "shield-check",
  "globe",
  "navigation",
]);

export const createCourierServiceSchema = z.object({
  title: requiredTrimmed(2, 100, "Service title"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug may contain lowercase letters, numbers, and hyphens.")
    .max(100)
    .optional(),
  badge: requiredTrimmed(2, 60, "Service badge"),
  shortDescription: requiredTrimmed(8, 280, "Short description"),
  fullDescription: requiredTrimmed(10, 1200, "Detailed description"),
  highlights: z
    .array(requiredTrimmed(2, 140, "Highlight item"))
    .min(1, "Add at least one service highlight.")
    .max(8),
  estimatedTransit: z
    .string()
    .trim()
    .max(80, "Estimated transit cannot exceed 80 characters.")
    .nullable()
    .optional(),
  imageUrl: z
    .string()
    .trim()
    .max(500, "Image URL cannot exceed 500 characters.")
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/images/") ||
        val.startsWith("/api/") ||
        /^https?:\/\/.+/i.test(val),
      "Image URL must be a valid https:// URL or /images/ path."
    )
    .nullable()
    .optional(),
  icon: z
    .string()
    .trim()
    .default("truck")
    .refine((val) => ALLOWED_SERVICE_ICONS.has(val), "Unsupported icon option."),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const updateCourierServiceSchema = createCourierServiceSchema.partial();

export type CreateCourierServiceInput = z.infer<
  typeof createCourierServiceSchema
>;
export type UpdateCourierServiceInput = z.infer<
  typeof updateCourierServiceSchema
>;

export const FAQ_CATEGORIES = ["tracking", "support", "services", "general"] as const;

export const createWebsiteFaqSchema = z.object({
  category: z.enum(FAQ_CATEGORIES).default("support"),
  question: requiredTrimmed(4, 240, "FAQ question"),
  answer: requiredTrimmed(8, 1500, "FAQ answer"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const updateWebsiteFaqSchema = createWebsiteFaqSchema.partial();

export type CreateWebsiteFaqInput = z.infer<typeof createWebsiteFaqSchema>;
export type UpdateWebsiteFaqInput = z.infer<typeof updateWebsiteFaqSchema>;

export const createWebsitePostSchema = z.object({
  title: requiredTrimmed(3, 220, "Post title"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug may contain lowercase letters, numbers, and hyphens.")
    .max(120)
    .optional(),
  category: requiredTrimmed(2, 60, "Post category").default("Updates"),
  excerpt: requiredTrimmed(8, 400, "Post summary"),
  content: requiredTrimmed(12, 12000, "Post content"),
  coverImageUrl: z
    .string()
    .trim()
    .max(500, "Cover image URL cannot exceed 500 characters.")
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/images/") ||
        val.startsWith("/api/") ||
        /^https?:\/\/.+/i.test(val),
      "Image URL must be a valid https:// URL or /images/ path."
    )
    .nullable()
    .optional(),
  publishedDate: requiredTrimmed(2, 60, "Published date").default("December 28, 2026"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const updateWebsitePostSchema = createWebsitePostSchema.partial();

export type CreateWebsitePostInput = z.infer<typeof createWebsitePostSchema>;
export type UpdateWebsitePostInput = z.infer<typeof updateWebsitePostSchema>;
