import { ShipmentStatus } from "@prisma/client";
import { z } from "zod";

export const listTrackingHistoryQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(ShipmentStatus).optional(),
  location: z.string().trim().max(120).optional(),
  adminId: z.string().trim().max(64).optional(),
  startDate: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
      "Start date must use YYYY-MM-DD format."
    ),
  endDate: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
      "End date must use YYYY-MM-DD format."
    ),
  sortOrder: z.enum(["desc", "asc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(15),
  scope: z.enum(["all", "page"]).optional().default("all"),
});

export type ListTrackingHistoryQuery = z.infer<
  typeof listTrackingHistoryQuerySchema
>;
