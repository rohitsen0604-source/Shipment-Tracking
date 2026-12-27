import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import {
  DEFAULT_ABOUT_PILLARS,
  DEFAULT_FAQS_SEED,
  DEFAULT_HERO_STATS,
  DEFAULT_HOW_IT_WORKS_STEPS,
  DEFAULT_SERVICES_SEED,
  DEFAULT_SUPPORT_STATUS_GUIDE,
  DEFAULT_TRACK_INSTRUCTIONS,
  DEFAULT_WHY_CHOOSE_ITEMS,
} from "./cms.defaults";
import type {
  CreateCourierServiceInput,
  CreateWebsiteFaqInput,
  UpdateCourierServiceInput,
  UpdateWebsiteContentInput,
  UpdateWebsiteFaqInput,
} from "./cms.validation";

export const WEBSITE_CONTENT_ID = "default";

const toSlug = (raw: string): string =>
  raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90) || "service";

const buildDefaultContentData = () => ({
  id: WEBSITE_CONTENT_ID,
  heroStats: DEFAULT_HERO_STATS as unknown as Prisma.InputJsonValue,
  howItWorksSteps: DEFAULT_HOW_IT_WORKS_STEPS as unknown as Prisma.InputJsonValue,
  whyChooseItems: DEFAULT_WHY_CHOOSE_ITEMS as unknown as Prisma.InputJsonValue,
  trackInstructions: DEFAULT_TRACK_INSTRUCTIONS as unknown as Prisma.InputJsonValue,
  aboutPillars: DEFAULT_ABOUT_PILLARS as unknown as Prisma.InputJsonValue,
  supportStatusGuide: DEFAULT_SUPPORT_STATUS_GUIDE as unknown as Prisma.InputJsonValue,
});

export const ensureCmsBootstrapped = async () => {
  try {
    let content = await prisma.websiteContent.findUnique({
      where: { id: WEBSITE_CONTENT_ID },
    });

    if (!content) {
      content = await prisma.websiteContent.create({
        data: buildDefaultContentData(),
      });

      const [serviceCount, faqCount] = await Promise.all([
        prisma.courierService.count(),
        prisma.websiteFaq.count(),
      ]);

      if (serviceCount === 0) {
        await prisma.courierService.createMany({
          data: DEFAULT_SERVICES_SEED.map((s) => ({
            ...s,
            highlights: s.highlights as unknown as Prisma.InputJsonValue,
          })),
        });
      }

      if (faqCount === 0) {
        await prisma.websiteFaq.createMany({
          data: DEFAULT_FAQS_SEED,
        });
      }
    }

    return content;
  } catch {
    throw new AppError(
      "Unable to load website CMS content from database.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const getPublicCmsBundle = async () => {
  const content = await ensureCmsBootstrapped();
  const [services, faqs] = await Promise.all([
    prisma.courierService.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.websiteFaq.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return { content, services, faqs };
};

export const getAdminCmsBundle = async () => {
  const content = await ensureCmsBootstrapped();
  const [services, faqs] = await Promise.all([
    prisma.courierService.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.websiteFaq.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return { content, services, faqs };
};

export const updateWebsiteContent = async (input: UpdateWebsiteContentInput) => {
  await ensureCmsBootstrapped();

  const data: Prisma.WebsiteContentUpdateInput = {};

  if (input.heroEyebrow !== undefined) data.heroEyebrow = input.heroEyebrow;
  if (input.heroTitleLine1 !== undefined) data.heroTitleLine1 = input.heroTitleLine1;
  if (input.heroTitleLine2 !== undefined) data.heroTitleLine2 = input.heroTitleLine2;
  if (input.heroTitleAccent !== undefined) data.heroTitleAccent = input.heroTitleAccent;
  if (input.heroDescription !== undefined) data.heroDescription = input.heroDescription;
  if (input.heroSearchPlaceholder !== undefined) {
    data.heroSearchPlaceholder = input.heroSearchPlaceholder;
  }
  if (input.heroStats !== undefined) {
    data.heroStats = input.heroStats as unknown as Prisma.InputJsonValue;
  }

  if (input.servicesEyebrow !== undefined) data.servicesEyebrow = input.servicesEyebrow;
  if (input.servicesTitle !== undefined) data.servicesTitle = input.servicesTitle;
  if (input.servicesDescription !== undefined) {
    data.servicesDescription = input.servicesDescription;
  }

  if (input.howItWorksEyebrow !== undefined) {
    data.howItWorksEyebrow = input.howItWorksEyebrow;
  }
  if (input.howItWorksTitle !== undefined) data.howItWorksTitle = input.howItWorksTitle;
  if (input.howItWorksSubtitle !== undefined) {
    data.howItWorksSubtitle = input.howItWorksSubtitle;
  }
  if (input.howItWorksSteps !== undefined) {
    data.howItWorksSteps = input.howItWorksSteps as unknown as Prisma.InputJsonValue;
  }

  if (input.whyChooseEyebrow !== undefined) data.whyChooseEyebrow = input.whyChooseEyebrow;
  if (input.whyChooseTitle !== undefined) data.whyChooseTitle = input.whyChooseTitle;
  if (input.whyChooseDescription !== undefined) {
    data.whyChooseDescription = input.whyChooseDescription;
  }
  if (input.whyChooseCtaLabel !== undefined) {
    data.whyChooseCtaLabel = input.whyChooseCtaLabel;
  }
  if (input.whyChooseItems !== undefined) {
    data.whyChooseItems = input.whyChooseItems as unknown as Prisma.InputJsonValue;
  }

  if (input.trackPageEyebrow !== undefined) data.trackPageEyebrow = input.trackPageEyebrow;
  if (input.trackPageTitle !== undefined) data.trackPageTitle = input.trackPageTitle;
  if (input.trackPageDescription !== undefined) {
    data.trackPageDescription = input.trackPageDescription;
  }
  if (input.trackInputPlaceholder !== undefined) {
    data.trackInputPlaceholder = input.trackInputPlaceholder;
  }
  if (input.trackInstructions !== undefined) {
    data.trackInstructions = input.trackInstructions as unknown as Prisma.InputJsonValue;
  }

  if (input.servicesPageEyebrow !== undefined) {
    data.servicesPageEyebrow = input.servicesPageEyebrow;
  }
  if (input.servicesPageTitle !== undefined) {
    data.servicesPageTitle = input.servicesPageTitle;
  }
  if (input.servicesPageDescription !== undefined) {
    data.servicesPageDescription = input.servicesPageDescription;
  }
  if (input.servicesCtaTitle !== undefined) {
    data.servicesCtaTitle = input.servicesCtaTitle;
  }
  if (input.servicesCtaDescription !== undefined) {
    data.servicesCtaDescription = input.servicesCtaDescription;
  }

  if (input.aboutEyebrow !== undefined) data.aboutEyebrow = input.aboutEyebrow;
  if (input.aboutTitle !== undefined) data.aboutTitle = input.aboutTitle;
  if (input.aboutMissionBody !== undefined) data.aboutMissionBody = input.aboutMissionBody;
  if (input.aboutPillars !== undefined) {
    data.aboutPillars = input.aboutPillars as unknown as Prisma.InputJsonValue;
  }
  if (input.aboutCtaTitle !== undefined) data.aboutCtaTitle = input.aboutCtaTitle;
  if (input.aboutCtaButtonText !== undefined) {
    data.aboutCtaButtonText = input.aboutCtaButtonText;
  }

  if (input.supportPageEyebrow !== undefined) {
    data.supportPageEyebrow = input.supportPageEyebrow;
  }
  if (input.supportPageTitle !== undefined) data.supportPageTitle = input.supportPageTitle;
  if (input.supportPageDescription !== undefined) {
    data.supportPageDescription = input.supportPageDescription;
  }
  if (input.supportStatusGuide !== undefined) {
    data.supportStatusGuide = input.supportStatusGuide as unknown as Prisma.InputJsonValue;
  }

  if (input.contactPageEyebrow !== undefined) {
    data.contactPageEyebrow = input.contactPageEyebrow;
  }
  if (input.contactPageTitle !== undefined) data.contactPageTitle = input.contactPageTitle;
  if (input.contactPageDescription !== undefined) {
    data.contactPageDescription = input.contactPageDescription;
  }
  if (input.contactSectionEyebrow !== undefined) {
    data.contactSectionEyebrow = input.contactSectionEyebrow;
  }
  if (input.contactSectionTitle !== undefined) {
    data.contactSectionTitle = input.contactSectionTitle;
  }

  return prisma.websiteContent.update({
    where: { id: WEBSITE_CONTENT_ID },
    data,
  });
};

export const createCourierService = async (input: CreateCourierServiceInput) => {
  await ensureCmsBootstrapped();

  const baseSlug = input.slug || toSlug(input.title);
  const existingWithSlug = await prisma.courierService.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });
  const slug = existingWithSlug
    ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
    : baseSlug;

  return prisma.courierService.create({
    data: {
      title: input.title,
      slug,
      badge: input.badge,
      shortDescription: input.shortDescription,
      fullDescription: input.fullDescription,
      highlights: input.highlights as unknown as Prisma.InputJsonValue,
      estimatedTransit: input.estimatedTransit?.trim() || null,
      icon: input.icon,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });
};

export const updateCourierService = async (
  id: string,
  input: UpdateCourierServiceInput
) => {
  const existing = await prisma.courierService.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Service module not found.", 404, "SERVICE_NOT_FOUND");
  }

  const data: Prisma.CourierServiceUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.slug !== undefined) {
    const conflict = await prisma.courierService.findFirst({
      where: { slug: input.slug, NOT: { id } },
      select: { id: true },
    });
    if (conflict) {
      throw new AppError(
        "Another service already uses that URL slug.",
        409,
        "DUPLICATE_SLUG"
      );
    }
    data.slug = input.slug;
  }
  if (input.badge !== undefined) data.badge = input.badge;
  if (input.shortDescription !== undefined) {
    data.shortDescription = input.shortDescription;
  }
  if (input.fullDescription !== undefined) {
    data.fullDescription = input.fullDescription;
  }
  if (input.highlights !== undefined) {
    data.highlights = input.highlights as unknown as Prisma.InputJsonValue;
  }
  if (input.estimatedTransit !== undefined) {
    data.estimatedTransit = input.estimatedTransit?.trim() || null;
  }
  if (input.icon !== undefined) data.icon = input.icon;
  if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;
  if (input.isActive !== undefined) data.isActive = input.isActive;

  return prisma.courierService.update({ where: { id }, data });
};

export const deleteCourierService = async (id: string) => {
  const existing = await prisma.courierService.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Service module not found.", 404, "SERVICE_NOT_FOUND");
  }

  await prisma.courierService.delete({ where: { id } });
  return { id };
};

export const createWebsiteFaq = async (input: CreateWebsiteFaqInput) => {
  await ensureCmsBootstrapped();

  return prisma.websiteFaq.create({
    data: {
      category: input.category,
      question: input.question,
      answer: input.answer,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });
};

export const updateWebsiteFaq = async (
  id: string,
  input: UpdateWebsiteFaqInput
) => {
  const existing = await prisma.websiteFaq.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("FAQ entry not found.", 404, "FAQ_NOT_FOUND");
  }

  return prisma.websiteFaq.update({
    where: { id },
    data: {
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.question !== undefined ? { question: input.question } : {}),
      ...(input.answer !== undefined ? { answer: input.answer } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
};

export const deleteWebsiteFaq = async (id: string) => {
  const existing = await prisma.websiteFaq.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("FAQ entry not found.", 404, "FAQ_NOT_FOUND");
  }

  await prisma.websiteFaq.delete({ where: { id } });
  return { id };
};
