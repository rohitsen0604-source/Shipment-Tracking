import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { AppError } from "../middleware/errorHandler";
import { ADMIN_COOKIE_NAME } from "../utils/cookies";

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

/**
 * CSRF protection for cookie-authenticated mutating requests.
 * Rejects cross-origin state-changing requests whose Origin or Referer
 * is not in the configured CORS allowlist.
 */
export const csrfProtection = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const hasAuthCookie =
    typeof req.cookies?.[ADMIN_COOKIE_NAME] === "string" &&
    req.cookies[ADMIN_COOKIE_NAME].length > 0;

  if (!hasAuthCookie) {
    next();
    return;
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;

  if (originHeader) {
    if (!env.corsOrigins.includes(originHeader)) {
      next(
        new AppError(
          "Cross-origin request rejected by CSRF protection.",
          403,
          "CSRF_FORBIDDEN"
        )
      );
      return;
    }
    next();
    return;
  }

  if (refererHeader) {
    try {
      const refOrigin = new URL(refererHeader).origin;
      if (!env.corsOrigins.includes(refOrigin)) {
        next(
          new AppError(
            "Cross-origin referer rejected by CSRF protection.",
            403,
            "CSRF_FORBIDDEN"
          )
        );
        return;
      }
    } catch {
      next(new AppError("Invalid referer header.", 403, "CSRF_FORBIDDEN"));
      return;
    }
  }

  next();
};
