import crypto from "node:crypto";
import { EnquiryStatus, Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import type {
  CreatePublicEnquiryInput,
  ListEnquiriesQuery,
  UpdateEnquiryInput,
} from "./enquiries.validation";

const generateReferenceCode = (): string => {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ENQ-${y}${m}${d}-${rand}`;
};

export const createCustomerEnquiry = async (
  input: CreatePublicEnquiryInput
) => {
  try {
    const created = await prisma.customerEnquiry.create({
      data: {
        referenceCode: generateReferenceCode(),
        name: input.name,
        email: input.email,
        phone: input.phone,
        trackingNumber: input.trackingNumber,
        subject: input.subject,
        message: input.message,
        source: input.source,
        status: EnquiryStatus.NEW,
      },
      select: {
        id: true,
        referenceCode: true,
        name: true,
        email: true,
        subject: true,
        status: true,
        createdAt: true,
      },
    });
    return created;
  } catch (error) {
    console.error("[Create Enquiry Error]", error);
    throw new AppError(
      "Unable to submit your enquiry right now.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const listCustomerEnquiries = async (query: ListEnquiriesQuery) => {
  const where: Prisma.CustomerEnquiryWhereInput = {};

  if (query.status !== "ALL") {
    where.status = query.status as EnquiryStatus;
  }

  if (query.search) {
    where.OR = [
      { referenceCode: { contains: query.search, mode: "insensitive" } },
      { name: { contains: query.search, mode: "insensitive" } },
      { email: { contains: query.search, mode: "insensitive" } },
      { trackingNumber: { contains: query.search, mode: "insensitive" } },
      { subject: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  try {
    const [items, total, newCount, inReviewCount, resolvedCount] =
      await Promise.all([
        prisma.customerEnquiry.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: query.limit,
        }),
        prisma.customerEnquiry.count({ where }),
        prisma.customerEnquiry.count({ where: { status: EnquiryStatus.NEW } }),
        prisma.customerEnquiry.count({
          where: { status: EnquiryStatus.IN_REVIEW },
        }),
        prisma.customerEnquiry.count({
          where: { status: EnquiryStatus.RESOLVED },
        }),
      ]);

    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
      counts: {
        all: newCount + inReviewCount + resolvedCount,
        new: newCount,
        inReview: inReviewCount,
        resolved: resolvedCount,
      },
    };
  } catch (error) {
    console.error("[List Enquiries Error]", error);
    throw new AppError(
      "Unable to load customer enquiries.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const updateCustomerEnquiry = async (
  id: string,
  input: UpdateEnquiryInput
) => {
  try {
    const existing = await prisma.customerEnquiry.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Enquiry not found.", 404, "ENQUIRY_NOT_FOUND");
    }

    return await prisma.customerEnquiry.update({
      where: { id },
      data: {
        status: input.status,
        adminNote: input.adminNote,
      },
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("[Update Enquiry Error]", error);
    throw new AppError(
      "Unable to update enquiry.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const deleteCustomerEnquiry = async (id: string) => {
  try {
    const existing = await prisma.customerEnquiry.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Enquiry not found.", 404, "ENQUIRY_NOT_FOUND");
    }
    await prisma.customerEnquiry.delete({ where: { id } });
    return { id };
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("[Delete Enquiry Error]", error);
    throw new AppError(
      "Unable to delete enquiry.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};
