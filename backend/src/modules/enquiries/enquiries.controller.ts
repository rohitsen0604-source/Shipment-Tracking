import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/errorHandler";
import {
  createCustomerEnquiry,
  deleteCustomerEnquiry,
  listCustomerEnquiries,
  updateCustomerEnquiry,
} from "./enquiries.service";
import {
  createPublicEnquirySchema,
  listEnquiriesQuerySchema,
  updateEnquirySchema,
} from "./enquiries.validation";

const singleParam = (raw: string | string[] | undefined): string =>
  (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";

export const handleCreatePublicEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createPublicEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Please check your enquiry details.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const enquiry = await createCustomerEnquiry(parsed.data);
    res.status(201).json({
      success: true,
      data: {
        enquiry,
        message: "Your enquiry has been received by our support team.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleListEnquiries = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = listEnquiriesQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid query parameters.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const result = await listCustomerEnquiries(parsed.data);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Enquiry ID is required.", 400, "INVALID_ENQUIRY_ID");
    }

    const parsed = updateEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid enquiry update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const enquiry = await updateCustomerEnquiry(id, parsed.data);
    res.status(200).json({
      success: true,
      data: {
        enquiry,
        message: "Enquiry updated.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Enquiry ID is required.", 400, "INVALID_ENQUIRY_ID");
    }

    const deleted = await deleteCustomerEnquiry(id);
    res.status(200).json({
      success: true,
      data: {
        ...deleted,
        message: "Enquiry deleted.",
      },
    });
  } catch (error) {
    next(error);
  }
};
