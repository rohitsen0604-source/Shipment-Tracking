import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/errorHandler";
import {
  createCourierService,
  createWebsiteFaq,
  deleteCourierService,
  deleteWebsiteFaq,
  getAdminCmsBundle,
  getPublicCmsBundle,
  updateCourierService,
  updateWebsiteContent,
  updateWebsiteFaq,
} from "./cms.service";
import {
  createCourierServiceSchema,
  createWebsiteFaqSchema,
  updateCourierServiceSchema,
  updateWebsiteContentSchema,
  updateWebsiteFaqSchema,
} from "./cms.validation";

const singleParam = (raw: string | string[] | undefined): string =>
  (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";

export const handleGetPublicCms = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bundle = await getPublicCmsBundle();
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.status(200).json({
      success: true,
      data: bundle,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetAdminCms = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bundle = await getAdminCmsBundle();
    res.status(200).json({
      success: true,
      data: bundle,
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateWebsiteContent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = updateWebsiteContentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid website content payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const content = await updateWebsiteContent(parsed.data);
    res.status(200).json({
      success: true,
      data: {
        content,
        message: "Website page content saved and published.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleCreateCourierService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createCourierServiceSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid service payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const service = await createCourierService(parsed.data);
    res.status(201).json({
      success: true,
      data: {
        service,
        message: "Courier service module created.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateCourierService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Service ID is required.", 400, "INVALID_SERVICE_ID");
    }

    const parsed = updateCourierServiceSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid service update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const service = await updateCourierService(id, parsed.data);
    res.status(200).json({
      success: true,
      data: {
        service,
        message: "Courier service module updated.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteCourierService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Service ID is required.", 400, "INVALID_SERVICE_ID");
    }

    const deleted = await deleteCourierService(id);
    res.status(200).json({
      success: true,
      data: {
        ...deleted,
        message: "Courier service module deleted.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleCreateWebsiteFaq = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createWebsiteFaqSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid FAQ payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const faq = await createWebsiteFaq(parsed.data);
    res.status(201).json({
      success: true,
      data: {
        faq,
        message: "FAQ item created.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateWebsiteFaq = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("FAQ ID is required.", 400, "INVALID_FAQ_ID");
    }

    const parsed = updateWebsiteFaqSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid FAQ update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const faq = await updateWebsiteFaq(id, parsed.data);
    res.status(200).json({
      success: true,
      data: {
        faq,
        message: "FAQ item updated.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteWebsiteFaq = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("FAQ ID is required.", 400, "INVALID_FAQ_ID");
    }

    const deleted = await deleteWebsiteFaq(id);
    res.status(200).json({
      success: true,
      data: {
        ...deleted,
        message: "FAQ item deleted.",
      },
    });
  } catch (error) {
    next(error);
  }
};
