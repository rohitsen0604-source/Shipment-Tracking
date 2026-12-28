import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import {
  DEFAULT_ABOUT_PILLARS,
  DEFAULT_FAQS_SEED,
  DEFAULT_FOOTER_QUICK_LINKS,
  DEFAULT_HERO_STATS,
  DEFAULT_HOW_IT_WORKS_STEPS,
  DEFAULT_POSTS_SEED,
  DEFAULT_PRIVACY_SECTIONS,
  DEFAULT_SERVICES_SEED,
  DEFAULT_SUPPORT_STATUS_GUIDE,
  DEFAULT_TRACK_INSTRUCTIONS,
  DEFAULT_WHY_CHOOSE_ITEMS,
} from "./cms.defaults";
import type {
  CreateCourierServiceInput,
  CreateWebsiteFaqInput,
  CreateWebsitePostInput,
  UpdateCourierServiceInput,
  UpdateWebsiteContentInput,
  UpdateWebsiteFaqInput,
  UpdateWebsitePostInput,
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
  footerQuickLinks: DEFAULT_FOOTER_QUICK_LINKS as unknown as Prisma.InputJsonValue,
  privacySections: DEFAULT_PRIVACY_SECTIONS as unknown as Prisma.InputJsonValue,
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

    // Backfill default card images only when any seeded service is missing an imageUrl
    const missingImageCount = await prisma.courierService.count({
      where: { imageUrl: null },
    });
    if (missingImageCount > 0) {
      await Promise.all(
        DEFAULT_SERVICES_SEED.filter((seed) => Boolean(seed.imageUrl)).map(
          (seed) =>
            prisma.courierService.updateMany({
              where: { slug: seed.slug, imageUrl: null },
              data: { imageUrl: seed.imageUrl },
            })
        )
      );
    }

    // Backfill default feature images on whyChooseItems when imageUrl key is missing
    if (Array.isArray(content.whyChooseItems)) {
      let changed = false;
      const updatedItems = (
        content.whyChooseItems as Array<Record<string, unknown>>
      ).map((item, idx) => {
        if (item.imageUrl === undefined && DEFAULT_WHY_CHOOSE_ITEMS[idx]?.imageUrl) {
          changed = true;
          return { ...item, imageUrl: DEFAULT_WHY_CHOOSE_ITEMS[idx].imageUrl };
        }
        return item;
      });
      if (changed) {
        content = await prisma.websiteContent.update({
          where: { id: WEBSITE_CONTENT_ID },
          data: {
            whyChooseItems: updatedItems as unknown as Prisma.InputJsonValue,
          },
        });
      }
    }

    // Backfill default privacy sections if not yet set
    if (content.privacySections == null) {
      content = await prisma.websiteContent.update({
        where: { id: WEBSITE_CONTENT_ID },
        data: {
          privacySections: DEFAULT_PRIVACY_SECTIONS as unknown as Prisma.InputJsonValue,
        },
      });
    }

    // Seed initial Skypost Express posts if website_posts table is empty
    const postCount = await prisma.websitePost.count();
    if (postCount === 0) {
      await prisma.websitePost.createMany({
        data: DEFAULT_POSTS_SEED,
      });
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
  const [services, faqs, posts] = await Promise.all([
    prisma.courierService.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.websiteFaq.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.websitePost.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return { content, services, faqs, posts };
};

export const getAdminCmsBundle = async () => {
  const content = await ensureCmsBootstrapped();
  const [services, faqs, posts] = await Promise.all([
    prisma.courierService.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.websiteFaq.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.websitePost.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return { content, services, faqs, posts };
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

  if (input.trackNowPageEyebrow !== undefined) {
    data.trackNowPageEyebrow = input.trackNowPageEyebrow;
  }
  if (input.trackNowPageTitle !== undefined) {
    data.trackNowPageTitle = input.trackNowPageTitle;
  }
  if (input.trackNowPageDescription !== undefined) {
    data.trackNowPageDescription = input.trackNowPageDescription;
  }
  if (input.trackNowInputPlaceholder !== undefined) {
    data.trackNowInputPlaceholder = input.trackNowInputPlaceholder;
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
  if (input.aboutVisionBody !== undefined) data.aboutVisionBody = input.aboutVisionBody;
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
  if (input.contactSectionDescription !== undefined) {
    data.contactSectionDescription = input.contactSectionDescription;
  }
  if (input.contactCardBadge !== undefined) {
    data.contactCardBadge = input.contactCardBadge;
  }
  if (input.contactCardTitle !== undefined) {
    data.contactCardTitle = input.contactCardTitle;
  }
  if (input.contactCardDescription !== undefined) {
    data.contactCardDescription = input.contactCardDescription;
  }
  if (input.contactCardLinkLabel !== undefined) {
    data.contactCardLinkLabel = input.contactCardLinkLabel;
  }
  if (input.footerDescription !== undefined) {
    data.footerDescription = input.footerDescription;
  }
  if (input.footerNote !== undefined) {
    data.footerNote = input.footerNote;
  }
  if (input.footerCopyright !== undefined) {
    data.footerCopyright = input.footerCopyright;
  }
  if (input.footerQuickLinksTitle !== undefined) {
    data.footerQuickLinksTitle = input.footerQuickLinksTitle;
  }
  if (input.footerContactTitle !== undefined) {
    data.footerContactTitle = input.footerContactTitle;
  }
  if (input.footerQuickLinks !== undefined) {
    data.footerQuickLinks = input.footerQuickLinks as unknown as Prisma.InputJsonValue;
  }
  if (input.postsPageEyebrow !== undefined) {
    data.postsPageEyebrow = input.postsPageEyebrow;
  }
  if (input.postsPageTitle !== undefined) {
    data.postsPageTitle = input.postsPageTitle;
  }
  if (input.postsPageDescription !== undefined) {
    data.postsPageDescription = input.postsPageDescription;
  }
  if (input.privacyPolicyTitle !== undefined) {
    data.privacyPolicyTitle = input.privacyPolicyTitle;
  }
  if (input.privacyEffectiveDate !== undefined) {
    data.privacyEffectiveDate = input.privacyEffectiveDate;
  }
  if (input.privacyIntro !== undefined) {
    data.privacyIntro = input.privacyIntro;
  }
  if (input.privacySections !== undefined) {
    data.privacySections = input.privacySections as unknown as Prisma.InputJsonValue;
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
      imageUrl: input.imageUrl?.trim() || null,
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
  if (input.imageUrl !== undefined) {
    data.imageUrl = input.imageUrl?.trim() || null;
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

export const MAX_SERVICE_IMAGE_BYTES = 3 * 1024 * 1024;

const detectServiceImageType = (
  buf: Buffer
): { ext: string; mime: string } | null => {
  if (buf.length < 12) return null;
  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { ext: "png", mime: "image/png" };
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  // WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
};

const getServiceImagesDir = () =>
  path.resolve(env.uploadDirectory, "services");

export const uploadCourierServiceImage = async (
  id: string,
  file: Express.Multer.File | undefined
) => {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError("Image file is required.", 400, "IMAGE_REQUIRED");
  }

  const existing = await prisma.courierService.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Service module not found.", 404, "SERVICE_NOT_FOUND");
  }

  const detected = detectServiceImageType(file.buffer);
  if (!detected) {
    throw new AppError(
      "Only PNG, JPEG, or WEBP images are supported.",
      400,
      "INVALID_IMAGE_FORMAT"
    );
  }

  const dir = getServiceImagesDir();
  await fs.mkdir(dir, { recursive: true });

  // Clean up previous uploaded files for this service id
  try {
    const files = await fs.readdir(dir);
    await Promise.all(
      files
        .filter((f) => f.startsWith(`${id}-`))
        .map((f) => fs.unlink(path.join(dir, f)).catch(() => undefined))
    );
  } catch {
    // ignore cleanup failures
  }

  const filename = `${id}-${crypto.randomBytes(6).toString("hex")}.${detected.ext}`;
  await fs.writeFile(path.join(dir, filename), file.buffer);

  const imageUrl = `/api/public/cms/services/${encodeURIComponent(id)}/image?v=${Date.now()}`;
  return prisma.courierService.update({
    where: { id },
    data: { imageUrl },
  });
};

export const readCourierServiceImageFile = async (
  id: string
): Promise<{ buffer: Buffer; mime: string } | null> => {
  const dir = getServiceImagesDir();
  try {
    const files = await fs.readdir(dir);
    const match = files.find((f) => f.startsWith(`${id}-`));
    if (!match) return null;
    const buffer = await fs.readFile(path.join(dir, match));
    const ext = path.extname(match).toLowerCase();
    const mime =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";
    return { buffer, mime };
  } catch {
    return null;
  }
};

const getWhyUsImagesDir = () => path.resolve(env.uploadDirectory, "why-us");

export const uploadWhyChooseItemImage = async (
  index: number,
  file: Express.Multer.File | undefined
) => {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError("Image file is required.", 400, "IMAGE_REQUIRED");
  }

  const content = await ensureCmsBootstrapped();
  const items = Array.isArray(content.whyChooseItems)
    ? [...(content.whyChooseItems as Array<Record<string, unknown>>)]
    : [];

  if (index < 0 || index >= items.length) {
    throw new AppError("Feature card index out of range.", 404, "ITEM_NOT_FOUND");
  }

  const detected = detectServiceImageType(file.buffer);
  if (!detected) {
    throw new AppError(
      "Only PNG, JPEG, or WEBP images are supported.",
      400,
      "INVALID_IMAGE_FORMAT"
    );
  }

  const dir = getWhyUsImagesDir();
  await fs.mkdir(dir, { recursive: true });

  try {
    const files = await fs.readdir(dir);
    await Promise.all(
      files
        .filter((f) => f.startsWith(`why-${index}-`))
        .map((f) => fs.unlink(path.join(dir, f)).catch(() => undefined))
    );
  } catch {
    // ignore cleanup failures
  }

  const filename = `why-${index}-${crypto.randomBytes(6).toString("hex")}.${detected.ext}`;
  await fs.writeFile(path.join(dir, filename), file.buffer);

  const imageUrl = `/api/public/cms/why-us/${index}/image?v=${Date.now()}`;
  items[index] = { ...items[index], imageUrl };

  const updated = await prisma.websiteContent.update({
    where: { id: WEBSITE_CONTENT_ID },
    data: {
      whyChooseItems: items as unknown as Prisma.InputJsonValue,
    },
  });

  return { content: updated, imageUrl };
};

export const readWhyChooseItemImageFile = async (
  index: number
): Promise<{ buffer: Buffer; mime: string } | null> => {
  const dir = getWhyUsImagesDir();
  try {
    const files = await fs.readdir(dir);
    const match = files.find((f) => f.startsWith(`why-${index}-`));
    if (!match) return null;
    const buffer = await fs.readFile(path.join(dir, match));
    const ext = path.extname(match).toLowerCase();
    const mime =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";
    return { buffer, mime };
  } catch {
    return null;
  }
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

const getPostImagesDir = (): string =>
  path.resolve(env.uploadDirectory, "posts");

export const getPublishedPosts = async () => {
  await ensureCmsBootstrapped();
  return prisma.websitePost.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
};

export const getPublishedPostBySlug = async (slug: string) => {
  await ensureCmsBootstrapped();
  const post = await prisma.websitePost.findFirst({
    where: { slug, isPublished: true },
  });
  if (!post) {
    throw new AppError("Post not found.", 404, "POST_NOT_FOUND");
  }
  return post;
};

export const createWebsitePost = async (input: CreateWebsitePostInput) => {
  await ensureCmsBootstrapped();

  const baseSlug = input.slug || toSlug(input.title);
  const existingWithSlug = await prisma.websitePost.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });
  const slug = existingWithSlug
    ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
    : baseSlug;

  return prisma.websitePost.create({
    data: {
      title: input.title,
      slug,
      category: input.category,
      excerpt: input.excerpt,
      content: input.content,
      coverImageUrl: input.coverImageUrl || null,
      publishedDate: input.publishedDate,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    },
  });
};

export const updateWebsitePost = async (
  id: string,
  input: UpdateWebsitePostInput
) => {
  const existing = await prisma.websitePost.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Post not found.", 404, "POST_NOT_FOUND");
  }

  let nextSlug: string | undefined;
  if (input.slug && input.slug !== existing.slug) {
    const conflict = await prisma.websitePost.findFirst({
      where: { slug: input.slug, id: { not: id } },
      select: { id: true },
    });
    if (conflict) {
      throw new AppError(
        "Another post already uses this URL slug.",
        409,
        "SLUG_CONFLICT"
      );
    }
    nextSlug = input.slug;
  }

  return prisma.websitePost.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
      ...(input.content !== undefined ? { content: input.content } : {}),
      ...(input.coverImageUrl !== undefined
        ? { coverImageUrl: input.coverImageUrl || null }
        : {}),
      ...(input.publishedDate !== undefined
        ? { publishedDate: input.publishedDate }
        : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isPublished !== undefined
        ? { isPublished: input.isPublished }
        : {}),
    },
  });
};

export const deleteWebsitePost = async (id: string) => {
  const existing = await prisma.websitePost.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Post not found.", 404, "POST_NOT_FOUND");
  }

  await prisma.websitePost.delete({ where: { id } });
  return { id };
};

export const uploadWebsitePostCoverImage = async (
  id: string,
  file?: Express.Multer.File
) => {
  if (!file) {
    throw new AppError("No post image file provided.", 400, "MISSING_FILE");
  }
  if (file.size > MAX_SERVICE_IMAGE_BYTES) {
    throw new AppError(
      "Post image must not exceed 3 MB.",
      400,
      "FILE_TOO_LARGE"
    );
  }
  const detected = detectServiceImageType(file.buffer);
  if (!detected) {
    throw new AppError(
      "Only valid PNG, JPEG, or WEBP images are supported.",
      400,
      "INVALID_IMAGE_CONTENT"
    );
  }

  const existing = await prisma.websitePost.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Post not found.", 404, "POST_NOT_FOUND");
  }

  const dir = getPostImagesDir();
  await fs.mkdir(dir, { recursive: true });
  const filename = `post-${id}-${crypto.randomUUID()}.${detected.ext}`;
  await fs.writeFile(path.join(dir, filename), file.buffer);

  try {
    const oldFiles = await fs.readdir(dir);
    for (const old of oldFiles) {
      if (old.startsWith(`post-${id}-`) && old !== filename) {
        await fs.unlink(path.join(dir, old)).catch(() => undefined);
      }
    }
  } catch {
    // Ignore cleanup failure
  }

  const coverImageUrl = `/api/public/cms/posts/${id}/image?v=${Date.now()}`;
  return prisma.websitePost.update({
    where: { id },
    data: { coverImageUrl },
  });
};

export const readWebsitePostCoverImageFile = async (
  id: string
): Promise<{ buffer: Buffer; mime: string } | null> => {
  const dir = getPostImagesDir();
  try {
    const files = await fs.readdir(dir);
    const match = files.find((f) => f.startsWith(`post-${id}-`));
    if (!match) return null;
    const buffer = await fs.readFile(path.join(dir, match));
    const ext = path.extname(match).toLowerCase();
    const mime =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";
    return { buffer, mime };
  } catch {
    return null;
  }
};
