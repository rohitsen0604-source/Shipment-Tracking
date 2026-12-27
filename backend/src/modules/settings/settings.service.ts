import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { type CompanySettings, Prisma } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import type { UpdateCompanySettingsInput } from "./settings.validation";

export const COMPANY_SETTINGS_ID = "default";
export const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export interface SocialLinksMap {
  linkedin?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  x?: string | null;
}

export interface AdminCompanySettingsDto {
  id: string;
  companyName: string;
  tagline: string | null;
  hasLogo: boolean;
  logoUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  supportEmail: string | null;
  websiteUrl: string | null;
  businessHours: string | null;
  description: string | null;
  gstNumber: string | null;
  registrationNumber: string | null;
  socialLinks: SocialLinksMap | null;
  trackingPrefix: string;
  customerTrackingUrl: string;
  defaultSupportMessage: string | null;
  receiptFooter: string | null;
  receiptTerms: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicCompanyBrandingDto {
  companyName: string;
  tagline: string | null;
  hasLogo: boolean;
  logoUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  supportEmail: string | null;
  websiteUrl: string | null;
  businessHours: string | null;
  description: string | null;
  socialLinks: SocialLinksMap | null;
  customerTrackingUrl: string;
  defaultSupportMessage: string | null;
  receiptFooter: string | null;
  receiptTerms: string | null;
  updatedAt: Date;
}

const getLogosDirectory = (): string => {
  return path.resolve(env.uploadDirectory, "logos");
};

const ensureLogosDirectory = async (): Promise<string> => {
  const dir = getLogosDirectory();
  await fs.mkdir(dir, { recursive: true });
  return dir;
};

const buildPublicLogoUrl = (record: CompanySettings): string | null => {
  if (!record.logoFilename) return null;
  const version = record.updatedAt.getTime();
  return `/api/public/company/logo?v=${version}`;
};

const parseSocialLinks = (
  raw: Prisma.JsonValue | null
): SocialLinksMap | null => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const cleaned: SocialLinksMap = {};
  for (const key of ["linkedin", "instagram", "facebook", "x"] as const) {
    const val = obj[key];
    if (typeof val === "string" && val.trim()) {
      cleaned[key] = val.trim();
    }
  }
  return Object.keys(cleaned).length > 0 ? cleaned : null;
};

const resolveCustomerTrackingUrl = (
  configured?: string | null
): string => {
  const candidate = (configured ?? "").trim() || env.customerPublicUrl;
  return candidate.replace(/\/+$/, "");
};

export const ensureCompanySettingsRecord =
  async (): Promise<CompanySettings> => {
    try {
      const existing = await prisma.companySettings.findUnique({
        where: { id: COMPANY_SETTINGS_ID },
      });

      if (existing) {
        return existing;
      }

      return await prisma.companySettings.create({
        data: {
          id: COMPANY_SETTINGS_ID,
          companyName: "Skypost Express",
          tagline: "Domestic & International Courier Service",
          logoFilename: "skypost-express-logo.png",
          logoMimeType: "image/png",
          address:
            "Shop No. 14, Omkar Bhawan, Street No. 2, Koldungri, Near Jambo Darshan, Andheri East",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400069",
          phone: "+91 7717508209",
          websiteUrl: "https://skypost-express-domestic.grexa.site",
          businessHours: "Monday - Sunday: 24 Hours",
          description:
            "In Andheri East, Mumbai, Skypost Express Domestic & International Courier Service is a trusted courier service for fast domestic and international deliveries, door-to-door service, safe packaging, and clear tracking.",
          trackingPrefix: process.env.TRACKING_PREFIX || "TRK",
          customerTrackingUrl: env.customerPublicUrl,
        },
      });
    } catch {
      throw new AppError(
        "Unable to load company settings from database.",
        503,
        "DATABASE_UNAVAILABLE"
      );
    }
  };

const toAdminDto = (record: CompanySettings): AdminCompanySettingsDto => ({
  id: record.id,
  companyName: record.companyName,
  tagline: record.tagline,
  hasLogo: Boolean(record.logoFilename),
  logoUrl: buildPublicLogoUrl(record),
  address: record.address,
  city: record.city,
  state: record.state,
  pincode: record.pincode,
  phone: record.phone,
  supportEmail: record.supportEmail,
  websiteUrl: record.websiteUrl,
  businessHours: record.businessHours,
  description: record.description,
  gstNumber: record.gstNumber,
  registrationNumber: record.registrationNumber,
  socialLinks: parseSocialLinks(record.socialLinks),
  trackingPrefix: record.trackingPrefix,
  customerTrackingUrl: resolveCustomerTrackingUrl(record.customerTrackingUrl),
  defaultSupportMessage: record.defaultSupportMessage,
  receiptFooter: record.receiptFooter,
  receiptTerms: record.receiptTerms,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

const toPublicDto = (record: CompanySettings): PublicCompanyBrandingDto => ({
  companyName: record.companyName,
  tagline: record.tagline,
  hasLogo: Boolean(record.logoFilename),
  logoUrl: buildPublicLogoUrl(record),
  address: record.address,
  city: record.city,
  state: record.state,
  pincode: record.pincode,
  phone: record.phone,
  supportEmail: record.supportEmail,
  websiteUrl: record.websiteUrl,
  businessHours: record.businessHours,
  description: record.description,
  socialLinks: parseSocialLinks(record.socialLinks),
  customerTrackingUrl: resolveCustomerTrackingUrl(record.customerTrackingUrl),
  defaultSupportMessage: record.defaultSupportMessage,
  receiptFooter: record.receiptFooter,
  receiptTerms: record.receiptTerms,
  updatedAt: record.updatedAt,
});

export const getCompanySettingsForAdmin =
  async (): Promise<AdminCompanySettingsDto> => {
    const record = await ensureCompanySettingsRecord();
    return toAdminDto(record);
  };

export const getPublicCompanyBranding =
  async (): Promise<PublicCompanyBrandingDto> => {
    const record = await ensureCompanySettingsRecord();
    return toPublicDto(record);
  };

export const updateCompanySettings = async (
  input: UpdateCompanySettingsInput
): Promise<AdminCompanySettingsDto> => {
  await ensureCompanySettingsRecord();

  const data: Prisma.CompanySettingsUpdateInput = {};

  if (input.companyName !== undefined) data.companyName = input.companyName;
  if (input.tagline !== undefined) data.tagline = input.tagline;
  if (input.address !== undefined) data.address = input.address;
  if (input.city !== undefined) data.city = input.city;
  if (input.state !== undefined) data.state = input.state;
  if (input.pincode !== undefined) data.pincode = input.pincode;
  if (input.phone !== undefined) data.phone = input.phone;
  if (input.supportEmail !== undefined) data.supportEmail = input.supportEmail;
  if (input.websiteUrl !== undefined) data.websiteUrl = input.websiteUrl;
  if (input.businessHours !== undefined) data.businessHours = input.businessHours;
  if (input.description !== undefined) data.description = input.description;
  if (input.gstNumber !== undefined) data.gstNumber = input.gstNumber;
  if (input.registrationNumber !== undefined) {
    data.registrationNumber = input.registrationNumber;
  }
  if (input.socialLinks !== undefined) {
    if (input.socialLinks === null) {
      data.socialLinks = Prisma.DbNull;
    } else {
      const cleaned: Record<string, string> = {};
      for (const key of ["linkedin", "instagram", "facebook", "x"] as const) {
        const val = input.socialLinks[key];
        if (typeof val === "string" && val.trim()) {
          cleaned[key] = val.trim();
        }
      }
      data.socialLinks =
        Object.keys(cleaned).length > 0 ? cleaned : Prisma.DbNull;
    }
  }
  if (input.trackingPrefix !== undefined) {
    data.trackingPrefix = input.trackingPrefix;
  }
  if (input.customerTrackingUrl !== undefined) {
    data.customerTrackingUrl = input.customerTrackingUrl;
  }
  if (input.defaultSupportMessage !== undefined) {
    data.defaultSupportMessage = input.defaultSupportMessage;
  }
  if (input.receiptFooter !== undefined) data.receiptFooter = input.receiptFooter;
  if (input.receiptTerms !== undefined) data.receiptTerms = input.receiptTerms;

  const updated = await prisma.companySettings.update({
    where: { id: COMPANY_SETTINGS_ID },
    data,
  });

  return toAdminDto(updated);
};

interface DetectedImageType {
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  extension: "png" | "jpg" | "webp";
}

const detectImageMagicBytes = (buffer: Buffer): DetectedImageType | null => {
  if (buffer.length < 12) return null;

  // Reject SVG / XML / HTML explicitly even if renamed
  const headerText = buffer
    .subarray(0, Math.min(buffer.length, 256))
    .toString("utf8")
    .trimStart()
    .toLowerCase();
  if (
    headerText.startsWith("<svg") ||
    headerText.startsWith("<?xml") ||
    headerText.startsWith("<!doctype") ||
    headerText.startsWith("<html")
  ) {
    return null;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  return null;
};

const safelyDeleteLogoFile = async (filename: string | null): Promise<void> => {
  if (!filename) return;
  const safeName = path.basename(filename);
  if (safeName !== filename) return;
  const target = path.join(getLogosDirectory(), safeName);
  try {
    await fs.unlink(target);
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code !== "ENOENT") {
      // Ignore cleanup errors after DB updates
    }
  }
};

export const uploadCompanyLogo = async (
  file: Express.Multer.File
): Promise<AdminCompanySettingsDto> => {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError("Logo image file is required.", 400, "MISSING_FILE");
  }

  if (file.size > MAX_LOGO_SIZE_BYTES || file.buffer.length > MAX_LOGO_SIZE_BYTES) {
    throw new AppError(
      "Logo file exceeds the 2 MB maximum limit.",
      400,
      "FILE_TOO_LARGE"
    );
  }

  const allowedDeclaredMimes = new Set([
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
  ]);
  if (!allowedDeclaredMimes.has(file.mimetype.toLowerCase())) {
    throw new AppError(
      "Only PNG, JPEG, and WEBP logo images are supported. SVG and executable files are rejected.",
      400,
      "UNSUPPORTED_FILE_TYPE"
    );
  }

  const detected = detectImageMagicBytes(file.buffer);
  if (!detected) {
    throw new AppError(
      "Uploaded file content does not match a valid PNG, JPEG, or WEBP image.",
      400,
      "INVALID_IMAGE_CONTENT"
    );
  }

  const existing = await ensureCompanySettingsRecord();
  const logosDir = await ensureLogosDirectory();
  const newFilename = `company-logo-${crypto.randomUUID()}.${detected.extension}`;
  const destinationPath = path.join(logosDir, newFilename);

  await fs.writeFile(destinationPath, file.buffer);

  try {
    const updated = await prisma.companySettings.update({
      where: { id: COMPANY_SETTINGS_ID },
      data: {
        logoFilename: newFilename,
        logoMimeType: detected.mimeType,
      },
    });

    if (existing.logoFilename && existing.logoFilename !== newFilename) {
      await safelyDeleteLogoFile(existing.logoFilename);
    }

    return toAdminDto(updated);
  } catch (error) {
    await safelyDeleteLogoFile(newFilename);
    throw error;
  }
};

export const deleteCompanyLogo = async (): Promise<AdminCompanySettingsDto> => {
  const existing = await ensureCompanySettingsRecord();
  const oldFilename = existing.logoFilename;

  const updated = await prisma.companySettings.update({
    where: { id: COMPANY_SETTINGS_ID },
    data: {
      logoFilename: null,
      logoMimeType: null,
    },
  });

  await safelyDeleteLogoFile(oldFilename);
  return toAdminDto(updated);
};

export const readCompanyLogoFile = async (): Promise<{
  buffer: Buffer;
  mimeType: string;
} | null> => {
  const settings = await ensureCompanySettingsRecord();
  if (!settings.logoFilename || !settings.logoMimeType) {
    return null;
  }

  const safeName = path.basename(settings.logoFilename);
  if (safeName !== settings.logoFilename) {
    return null;
  }

  const fullPath = path.join(getLogosDirectory(), safeName);
  try {
    const buffer = await fs.readFile(fullPath);
    return {
      buffer,
      mimeType: settings.logoMimeType,
    };
  } catch {
    if (safeName === "skypost-express-logo.png") {
      const bundledCandidates = [
        path.resolve(__dirname, "../../assets/skypost-express-logo.png"),
        path.resolve(process.cwd(), "src/assets/skypost-express-logo.png"),
      ];
      for (const candidate of bundledCandidates) {
        try {
          const buffer = await fs.readFile(candidate);
          return {
            buffer,
            mimeType: "image/png",
          };
        } catch {
          // try next candidate
        }
      }
    }
    return null;
  }
};
