import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/errorHandler";
import {
  ADMIN_COOKIE_NAME,
  getAdminCookieOptions,
  getClearAdminCookieOptions,
} from "../../utils/cookies";
import {
  changeAdminPassword,
  getAdminProfileById,
  loginAdmin,
  updateAdminProfile,
} from "./auth.service";
import {
  changePasswordSchema,
  loginSchema,
  updateProfileSchema,
} from "./auth.validation";

export const handleLogin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new AppError(
        firstIssue?.message ?? "Invalid login payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const { admin, token, rememberMe } = await loginAdmin(parsed.data);

    res.cookie(ADMIN_COOKIE_NAME, token, getAdminCookieOptions(rememberMe));
    res.status(200).json({
      success: true,
      data: {
        admin,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.admin) {
      throw new AppError("Authentication is required.", 401, "UNAUTHORIZED");
    }

    const admin = await getAdminProfileById(req.admin.adminId);
    res.status(200).json({
      success: true,
      data: {
        admin,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleLogout = (
  _req: Request,
  res: Response
): void => {
  res.clearCookie(ADMIN_COOKIE_NAME, getClearAdminCookieOptions());
  res.status(200).json({
    success: true,
    data: {
      message: "Signed out successfully.",
    },
  });
};

export const handleUpdateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.admin) {
      throw new AppError("Authentication is required.", 401, "UNAUTHORIZED");
    }

    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new AppError(
        firstIssue?.message ?? "Invalid profile details.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const admin = await updateAdminProfile(req.admin.adminId, parsed.data);
    res.status(200).json({
      success: true,
      data: {
        admin,
        message: "Administrator profile updated successfully.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleChangePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.admin) {
      throw new AppError("Authentication is required.", 401, "UNAUTHORIZED");
    }

    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new AppError(
        firstIssue?.message ?? "Invalid password update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    await changeAdminPassword(req.admin.adminId, parsed.data);

    // Clear cookie so active browser sessions re-authenticate with the new password
    res.clearCookie(ADMIN_COOKIE_NAME, getClearAdminCookieOptions());
    res.status(200).json({
      success: true,
      data: {
        message:
          "Password updated successfully. All active sessions have been signed out; please sign in again.",
        reauthenticationRequired: true,
      },
    });
  } catch (error) {
    next(error);
  }
};
