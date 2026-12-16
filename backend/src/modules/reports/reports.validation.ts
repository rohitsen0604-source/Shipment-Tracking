import { ShipmentStatus } from "@prisma/client";
import { z } from "zod";

const dateStringSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
    "Date must use YYYY-MM-DD format."
  );

const statusFilterSchema = z.union([
  z.nativeEnum(ShipmentStatus),
  z.literal("PENDING"),
]);

export const reportsFilterSchema = z
  .object({
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    status: statusFilterSchema.optional(),
    origin: z.string().trim().max(120).optional(),
    destination: z.string().trim().max(120).optional(),
    shipmentType: z.string().trim().max(80).optional(),
    search: z.string().trim().max(100).optional(),
    groupBy: z.enum(["auto", "day", "week", "month"]).optional().default("auto"),
    sortBy: z
      .enum([
        "bookingDate",
        "updatedAt",
        "expectedDeliveryDate",
        "deliveredAt",
        "trackingNumber",
        "currentStatus",
        "origin",
        "destination",
      ])
      .optional()
      .default("bookingDate"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(15),
    scope: z.enum(["all", "page"]).optional().default("all"),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      message: "Start date cannot be after end date.",
      path: ["endDate"],
    }
  );

export type ReportsFilterQuery = z.infer<typeof reportsFilterSchema>;
