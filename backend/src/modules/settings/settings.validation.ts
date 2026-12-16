import { z } from "zod";

const emptyToNull = (val: unknown): string | null | undefined => {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (typeof val !== "string") return undefined;
  const trimmed = val.trim();
  return trimmed.length === 0 ? null : trimmed;
};

const optionalText = (maxLen: number, label: string) =>
  z.preprocess(
    emptyToNull,
    z
      .string()
      .max(maxLen, `${label} cannot exceed ${maxLen} characters.`)
      .nullable()
      .optional()
  );

const optionalHttpUrl = (label: string, maxLen = 300) =>
  z.preprocess(
    emptyToNull,
    z
      .string()
      .max(maxLen, `${label} cannot exceed ${maxLen} characters.`)
      .refine(
        (val) => {
          try {
            const parsed = new URL(val);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        `${label} must be a valid http:// or https:// URL.`
      )
      .transform((val) => val.replace(/\/+$/, ""))
      .nullable()
      .optional()
  );

const optionalSocialLinks = z
  .object({
    linkedin: optionalHttpUrl("LinkedIn URL", 250),
    instagram: optionalHttpUrl("Instagram URL", 250),
    facebook: optionalHttpUrl("Facebook URL", 250),
    x: optionalHttpUrl("X / Twitter URL", 250),
  })
  .nullable()
  .optional();

export const updateCompanySettingsSchema = z.object({
  companyName: z
    .string({ required_error: "Company name is required." })
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(120, "Company name cannot exceed 120 characters.")
    .optional(),
  tagline: optionalText(160, "Company tagline"),
  address: optionalText(300, "Company address"),
  city: optionalText(100, "City"),
  state: optionalText(100, "State"),
  pincode: z.preprocess(
    emptyToNull,
    z
      .string()
      .regex(/^[1-9][0-9]{5}$/, "PIN code must be a valid 6-digit Indian PIN code.")
      .nullable()
      .optional()
  ),
  phone: z.preprocess(
    emptyToNull,
    z
      .string()
      .min(6, "Contact number must be at least 6 characters.")
      .max(30, "Contact number cannot exceed 30 characters.")
      .regex(/^[0-9+\-\s()]+$/, "Contact number contains invalid characters.")
      .nullable()
      .optional()
  ),
  supportEmail: z.preprocess(
    emptyToNull,
    z
      .string()
      .email("Support email must be a valid email address.")
      .max(150, "Support email cannot exceed 150 characters.")
      .transform((v) => v.toLowerCase())
      .nullable()
      .optional()
  ),
  websiteUrl: optionalHttpUrl("Website URL", 250),
  businessHours: optionalText(160, "Business hours"),
  description: optionalText(1200, "Company description"),
  gstNumber: optionalText(40, "GST number"),
  registrationNumber: optionalText(60, "Business registration number"),
  socialLinks: optionalSocialLinks,
  trackingPrefix: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9][A-Z0-9-]{1,7}$/,
      "Tracking prefix must be 2–8 characters using letters, numbers, or hyphens."
    )
    .optional(),
  customerTrackingUrl: optionalHttpUrl("Customer tracking website URL", 250),
  defaultSupportMessage: optionalText(500, "Default customer support message"),
  receiptFooter: optionalText(500, "Receipt footer message"),
  receiptTerms: optionalText(2500, "Receipt terms and conditions"),
});

export type UpdateCompanySettingsInput = z.infer<
  typeof updateCompanySettingsSchema
>;
