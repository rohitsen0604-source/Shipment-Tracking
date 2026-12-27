import { EnquiryStatus } from "@prisma/client";
import { z } from "zod";

export const createPublicEnquirySchema = z.object({
  name: z
    .string({ required_error: "Full name is required." })
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(120, "Name cannot exceed 120 characters."),
  email: z
    .string({ required_error: "Email address is required." })
    .trim()
    .email("Please enter a valid email address.")
    .max(160, "Email cannot exceed 160 characters."),
  phone: z
    .string()
    .trim()
    .max(25, "Phone number cannot exceed 25 characters.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  trackingNumber: z
    .string()
    .trim()
    .max(40, "Tracking number cannot exceed 40 characters.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v.toUpperCase() : null)),
  subject: z
    .string({ required_error: "Subject is required." })
    .trim()
    .min(3, "Subject must be at least 3 characters.")
    .max(160, "Subject cannot exceed 160 characters."),
  message: z
    .string({ required_error: "Message is required." })
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(2000, "Message cannot exceed 2000 characters."),
  source: z.enum(["contact", "support"]).default("contact"),
});

export const listEnquiriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
  search: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  status: z
    .enum(["ALL", "NEW", "IN_REVIEW", "RESOLVED"])
    .optional()
    .default("ALL"),
});

export const updateEnquirySchema = z.object({
  status: z.nativeEnum(EnquiryStatus),
  adminNote: z
    .string()
    .trim()
    .max(1000, "Admin note cannot exceed 1000 characters.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export type CreatePublicEnquiryInput = z.infer<typeof createPublicEnquirySchema>;
export type ListEnquiriesQuery = z.infer<typeof listEnquiriesQuerySchema>;
export type UpdateEnquiryInput = z.infer<typeof updateEnquirySchema>;
