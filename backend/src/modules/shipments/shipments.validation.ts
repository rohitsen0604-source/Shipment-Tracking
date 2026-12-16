import { ShipmentStatus } from "@prisma/client";
import { z } from "zod";

const INDIAN_PINCODE_REGEX = /^\d{6}$/;

const cleanOptionalString = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

const optionalEmail = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val.toLowerCase() : undefined))
  .refine(
    (val) => !val || z.string().email().safeParse(val).success,
    "Please enter a valid email address."
  );

const phoneSchema = z
  .string()
  .trim()
  .refine((val) => {
    const digits = val.replace(/[\s+()-]/g, "");
    return /^\d{10,15}$/.test(digits);
  }, "Phone number must contain 10 to 15 valid digits.");

const pincodeSchema = z
  .string()
  .trim()
  .regex(INDIAN_PINCODE_REGEX, "PIN code must be exactly 6 digits.");

const optionalDateSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined))
  .refine(
    (val) => !val || !Number.isNaN(Date.parse(val)),
    "Please provide a valid date."
  );

const optionalNonNegativeNumber = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === undefined || val === null || val === "") return undefined;
    const num = typeof val === "number" ? val : Number(val);
    return Number.isFinite(num) ? num : NaN;
  })
  .refine(
    (val) => val === undefined || (!Number.isNaN(val) && val >= 0),
    "Value must be a valid non-negative number."
  );

export const trackingParamSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(
    /^[A-Z0-9-]{4,40}$/,
    "Please enter a valid tracking number (4–40 letters, numbers, or hyphens)."
  );

export const shipmentIdParamSchema = z
  .string()
  .trim()
  .min(4, "Invalid shipment identifier.")
  .max(64, "Invalid shipment identifier.");

export const createShipmentSchema = z
  .object({
    senderName: z.string().trim().min(2, "Sender name is required.").max(120),
    senderPhone: phoneSchema,
    senderEmail: optionalEmail,
    senderAddress: z
      .string()
      .trim()
      .min(5, "Sender address is required.")
      .max(300),
    senderCity: z.string().trim().min(2, "Sender city is required.").max(100),
    senderState: z.string().trim().min(2, "Sender state is required.").max(100),
    senderPincode: pincodeSchema,

    receiverName: z
      .string()
      .trim()
      .min(2, "Receiver name is required.")
      .max(120),
    receiverPhone: phoneSchema,
    receiverEmail: optionalEmail,
    receiverAddress: z
      .string()
      .trim()
      .min(5, "Receiver address is required.")
      .max(300),
    receiverCity: z
      .string()
      .trim()
      .min(2, "Receiver city is required.")
      .max(100),
    receiverState: z
      .string()
      .trim()
      .min(2, "Receiver state is required.")
      .max(100),
    receiverPincode: pincodeSchema,

    shipmentType: z
      .string()
      .trim()
      .min(2, "Shipment type is required.")
      .max(80),
    parcelDescription: z
      .string()
      .trim()
      .min(2, "Parcel description is required.")
      .max(300),
    packageCount: z.coerce
      .number({ invalid_type_error: "Number of packages must be a number." })
      .int("Number of packages must be a whole number.")
      .min(1, "Number of packages must be at least 1.")
      .max(10000, "Number of packages cannot exceed 10,000."),
    weight: z.coerce
      .number({ invalid_type_error: "Weight must be a number." })
      .positive("Weight must be greater than zero.")
      .max(100000, "Weight cannot exceed 100,000 kg."),
    dimensions: cleanOptionalString(80),
    declaredValue: optionalNonNegativeNumber,

    origin: z.string().trim().min(2, "Origin is required.").max(120),
    destination: z.string().trim().min(2, "Destination is required.").max(120),
    bookingDate: optionalDateSchema,
    expectedDeliveryDate: optionalDateSchema,

    specialInstructions: cleanOptionalString(500),
    internalNotes: cleanOptionalString(1000),
  })
  .superRefine((data, ctx) => {
    if (data.origin.toLowerCase() === data.destination.toLowerCase()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["destination"],
        message: "Origin and destination cannot be identical.",
      });
    }

    if (data.bookingDate && data.expectedDeliveryDate) {
      const bookingMs = Date.parse(data.bookingDate);
      const expectedMs = Date.parse(data.expectedDeliveryDate);
      if (expectedMs < bookingMs) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expectedDeliveryDate"],
          message: "Expected delivery date cannot be before booking date.",
        });
      }
    }
  });

export const updateShipmentSchema = z
  .object({
    senderName: z.string().trim().min(2).max(120).optional(),
    senderPhone: phoneSchema.optional(),
    senderEmail: optionalEmail,
    senderAddress: z.string().trim().min(5).max(300).optional(),
    senderCity: z.string().trim().min(2).max(100).optional(),
    senderState: z.string().trim().min(2).max(100).optional(),
    senderPincode: pincodeSchema.optional(),

    receiverName: z.string().trim().min(2).max(120).optional(),
    receiverPhone: phoneSchema.optional(),
    receiverEmail: optionalEmail,
    receiverAddress: z.string().trim().min(5).max(300).optional(),
    receiverCity: z.string().trim().min(2).max(100).optional(),
    receiverState: z.string().trim().min(2).max(100).optional(),
    receiverPincode: pincodeSchema.optional(),

    shipmentType: z.string().trim().min(2).max(80).optional(),
    parcelDescription: z.string().trim().min(2).max(300).optional(),
    packageCount: z.coerce.number().int().min(1).max(10000).optional(),
    weight: z.coerce.number().positive().max(100000).optional(),
    dimensions: cleanOptionalString(80),
    declaredValue: optionalNonNegativeNumber,

    origin: z.string().trim().min(2).max(120).optional(),
    destination: z.string().trim().min(2).max(120).optional(),
    expectedDeliveryDate: optionalDateSchema,

    specialInstructions: cleanOptionalString(500),
    internalNotes: cleanOptionalString(1000),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.origin &&
      data.destination &&
      data.origin.toLowerCase() === data.destination.toLowerCase()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["destination"],
        message: "Origin and destination cannot be identical.",
      });
    }
  });

export const updateShipmentStatusSchema = z
  .object({
    status: z.nativeEnum(ShipmentStatus, {
      errorMap: () => ({ message: "Please select a valid shipment status." }),
    }),
    location: z
      .string({ required_error: "Current location is required." })
      .trim()
      .min(2, "Location must be at least 2 characters.")
      .max(150, "Location cannot exceed 150 characters."),
    description: z
      .string({ required_error: "Public tracking description is required." })
      .trim()
      .min(4, "Public tracking description must be at least 4 characters.")
      .max(500, "Description cannot exceed 500 characters."),
    internalRemarks: cleanOptionalString(1000),
    expectedDeliveryDate: z
      .union([z.string().trim(), z.null(), z.undefined()])
      .transform((val) => (val && val.length > 0 ? val : undefined))
      .refine(
        (val) => !val || !Number.isNaN(Date.parse(val)),
        "Please provide a valid expected delivery date."
      ),
    clearExpectedDeliveryDate: z.boolean().optional().default(false),
    expectedVersion: z.coerce.number().int().positive().optional(),
    isCorrection: z.boolean().optional().default(false),
    correctionReason: cleanOptionalString(500),
    idempotencyKey: cleanOptionalString(120),
  })
  .superRefine((data, ctx) => {
    if (
      data.isCorrection &&
      (!data.correctionReason || data.correctionReason.length < 8)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["correctionReason"],
        message:
          "A clear correction reason (at least 8 characters) is required when amending a terminal status.",
      });
    }
  });

export const listShipmentsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(ShipmentStatus).optional(),
  bookingDate: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
      "Booking date filter must use YYYY-MM-DD format."
    ),
  includeArchived: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  sortBy: z
    .enum([
      "bookingDate",
      "updatedAt",
      "trackingNumber",
      "currentStatus",
      "expectedDeliveryDate",
    ])
    .optional()
    .default("bookingDate"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

export type CreateShipmentInput = z.infer<typeof createShipmentSchema>;
export type UpdateShipmentInput = z.infer<typeof updateShipmentSchema>;
export type UpdateShipmentStatusInput = z.infer<
  typeof updateShipmentStatusSchema
>;
export type ListShipmentsQuery = z.infer<typeof listShipmentsQuerySchema>;
