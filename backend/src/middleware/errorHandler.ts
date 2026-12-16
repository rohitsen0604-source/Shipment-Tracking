import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode = 500,
    code = "INTERNAL_ERROR",
    details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(
    new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, "NOT_FOUND")
  );
};

export const errorHandler = (
  err: Error & { status?: number; type?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const isMalformedJson =
    err instanceof SyntaxError &&
    (err.status === 400 || err.type === "entity.parse.failed");

  const isAppError = err instanceof AppError;
  const statusCode = isMalformedJson
    ? 400
    : isAppError
      ? err.statusCode
      : 500;
  const code = isMalformedJson
    ? "INVALID_JSON"
    : isAppError
      ? err.code
      : "INTERNAL_SERVER_ERROR";
  const message = isMalformedJson
    ? "Malformed JSON request payload."
    : isAppError || env.nodeEnv !== "production"
      ? err.message
      : "An unexpected internal error occurred.";

  if ((!isAppError && !isMalformedJson) || statusCode >= 500) {
    console.error("[API Error]", {
      requestId: res.getHeader("X-Request-Id"),
      name: err.name,
      message: err.message,
      code,
      statusCode,
      ...(env.nodeEnv !== "production" ? { stack: err.stack } : {}),
    });
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(isAppError && err.details !== undefined ? { details: err.details } : {}),
    },
  });
};
