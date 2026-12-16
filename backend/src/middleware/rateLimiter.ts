import type { NextFunction, Request, Response } from "express";
import { AppError } from "../middleware/errorHandler";

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}

export const createRateLimiter = ({
  windowMs,
  maxRequests,
  keyPrefix,
}: RateLimitOptions) => {
  const buckets = new Map<string, Bucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();

    const existing = buckets.get(key);
    if (!existing || now > existing.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (existing.count >= maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      );
      res.setHeader("Retry-After", String(retryAfterSec));
      next(
        new AppError(
          "Too many requests. Please wait a moment and try again.",
          429,
          "RATE_LIMITED"
        )
      );
      return;
    }

    existing.count += 1;
    next();
  };
};
