import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { AppError } from "../../middleware/errorHandler";
import {
  deleteCompanyLogo,
  getCompanySettingsForAdmin,
  getPublicCompanyBranding,
  MAX_LOGO_SIZE_BYTES,
  readCompanyLogoFile,
  updateCompanySettings,
  uploadCompanyLogo,
} from "./settings.service";
import { updateCompanySettingsSchema } from "./settings.validation";

const logoUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_LOGO_SIZE_BYTES,
    files: 1,
  },
}).single("logo");

export const handleLogoUploadMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logoUploadMiddleware(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        next(
          new AppError(
            "Logo file exceeds the 2 MB maximum limit.",
            400,
            "FILE_TOO_LARGE"
          )
        );
        return;
      }
      next(new AppError(err.message, 400, "UPLOAD_ERROR"));
      return;
    }
    if (err) {
      next(err);
      return;
    }
    next();
  });
};

export const handleGetAdminCompanySettings = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const settings = await getCompanySettingsForAdmin();
    res.status(200).json({
      success: true,
      data: {
        settings,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateAdminCompanySettings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = updateCompanySettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new AppError(
        firstIssue?.message ?? "Invalid company settings payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const settings = await updateCompanySettings(parsed.data);
    res.status(200).json({
      success: true,
      data: {
        settings,
        message: "Company settings saved successfully.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUploadCompanyLogo = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      throw new AppError(
        "Please select a PNG, JPEG, or WEBP image file to upload.",
        400,
        "MISSING_FILE"
      );
    }

    const settings = await uploadCompanyLogo(req.file);
    res.status(200).json({
      success: true,
      data: {
        settings,
        message: "Company logo updated successfully.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteCompanyLogo = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const settings = await deleteCompanyLogo();
    res.status(200).json({
      success: true,
      data: {
        settings,
        message: "Company logo removed.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetPublicCompanyBranding = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const company = await getPublicCompanyBranding();
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.status(200).json({
      success: true,
      data: {
        company,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetPublicCompanyLogo = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const logo = await readCompanyLogoFile();
    if (!logo) {
      res.status(404).json({
        success: false,
        error: {
          code: "LOGO_NOT_FOUND",
          message: "No company logo has been uploaded.",
        },
      });
      return;
    }

    res.setHeader("Content-Type", logo.mimeType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Cache-Control", "public, max-age=60, must-revalidate");
    res.status(200).send(logo.buffer);
  } catch (error) {
    next(error);
  }
};
