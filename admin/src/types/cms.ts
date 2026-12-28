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

export interface CmsFooterLinkItem {
  label: string;
  href: string;
}

export interface CmsPrivacySectionItem {
  heading: string;
  body: string;
}

export interface WebsiteContentDto {
  id: string;
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroTitleAccent: string;
  heroDescription: string;
  heroSearchPlaceholder: string;
  heroStats: CmsHeroStat[];

  servicesEyebrow: string;
  servicesTitle: string;
  servicesDescription: string;

  howItWorksEyebrow: string;
  howItWorksTitle: string;
  howItWorksSubtitle: string;
  howItWorksSteps: CmsStepItem[];

  whyChooseEyebrow: string;
  whyChooseTitle: string;
  whyChooseDescription: string;
  whyChooseCtaLabel: string;
  whyChooseItems: CmsFeatureItem[];

  trackPageEyebrow: string;
  trackPageTitle: string;
  trackPageDescription: string;
  trackInputPlaceholder: string;
  trackInstructions: CmsTrackInstructionItem[];

  trackNowPageEyebrow: string;
  trackNowPageTitle: string;
  trackNowPageDescription: string;
  trackNowInputPlaceholder: string;

  servicesPageEyebrow: string;
  servicesPageTitle: string;
  servicesPageDescription: string;
  servicesCtaTitle: string;
  servicesCtaDescription: string;

  aboutEyebrow: string;
  aboutTitle: string;
  aboutMissionBody: string;
  aboutVisionBody: string;
  aboutPillars: CmsFeatureItem[];
  aboutCtaTitle: string;
  aboutCtaButtonText: string;

  supportPageEyebrow: string;
  supportPageTitle: string;
  supportPageDescription: string;
  supportStatusGuide: CmsStatusGuideItem[];

  contactPageEyebrow: string;
  contactPageTitle: string;
  contactPageDescription: string;
  contactSectionEyebrow: string;
  contactSectionTitle: string;
  contactSectionDescription: string;
  contactCardBadge: string;
  contactCardTitle: string;
  contactCardDescription: string;
  contactCardLinkLabel: string;
  footerDescription: string;
  footerNote: string;
  footerCopyright: string;
  footerQuickLinksTitle?: string;
  footerContactTitle?: string;
  footerQuickLinks?: CmsFooterLinkItem[] | null;

  postsPageEyebrow?: string;
  postsPageTitle?: string;
  postsPageDescription?: string;

  privacyPolicyTitle?: string;
  privacyEffectiveDate?: string;
  privacyIntro?: string;
  privacySections?: CmsPrivacySectionItem[] | null;

  createdAt: string;
  updatedAt: string;
}

export type ServiceIconName =
  | "truck"
  | "zap"
  | "building"
  | "package"
  | "clock"
  | "shield-check"
  | "globe"
  | "navigation";

export interface CourierServiceDto {
  id: string;
  title: string;
  slug: string;
  badge: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  estimatedTransit: string | null;
  imageUrl: string | null;
  icon: ServiceIconName;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FaqCategory = "tracking" | "support" | "services" | "general";

export interface WebsiteFaqDto {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WebsitePostDto {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  publishedDate: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCmsBundle {
  content: WebsiteContentDto;
  services: CourierServiceDto[];
  faqs: WebsiteFaqDto[];
  posts: WebsitePostDto[];
}
