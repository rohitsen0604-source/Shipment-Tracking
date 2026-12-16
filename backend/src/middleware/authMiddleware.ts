import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ADMIN_COOKIE_NAME } from "../utils/cookies";
import { verifyAdminToken } from "../utils/jwt";
import { AppError } from "./errorHandler";

export const authenticateAdmin = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const cookieToken =
    typeof req.cookies?.[ADMIN_COOKIE_NAME] === "string"
      ? req.cookies[ADMIN_COOKIE_NAME].trim()
      : undefined;

  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : undefined;

  const token = cookieToken || bearerToken;

  if (!token) {
    next(new AppError("Authentication is required.", 401, "UNAUTHORIZED"));
    return;
  }

  try {
    const payload = verifyAdminToken(token);
    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        isActive: true,
        tokenVersion: true,
      },
    });

    if (!admin || !admin.isActive) {
      next(new AppError("Administrator account is inactive.", 401, "UNAUTHORIZED"));
      return;
    }

    if (
      payload.tv !== undefined &&
      admin.tokenVersion !== payload.tv
    ) {
      next(
        new AppError(
          "Your session has expired. Please sign in again.",
          401,
          "SESSION_REVOKED"
        )
      );
      return;
    }

    req.admin = {
      adminId: admin.id,
      email: admin.email,
    };
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    next(
      new AppError(
        "Invalid or expired authentication session.",
        401,
        "INVALID_TOKEN"
      )
    );
  }
};
