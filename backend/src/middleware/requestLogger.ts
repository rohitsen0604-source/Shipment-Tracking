import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";

const SAFE_REQUEST_ID_REGEX = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * Attaches a sanitized X-Request-Id and emits structured HTTP access logs
 * without logging query parameters, cookies, auth headers, or request bodies.
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const incomingId = req.headers["x-request-id"];
  const requestId =
    typeof incomingId === "string" && SAFE_REQUEST_ID_REGEX.test(incomingId)
      ? incomingId
      : crypto.randomUUID();

  res.setHeader("X-Request-Id", requestId);
  const startNs = process.hrtime.bigint();

  res.on("finish", () => {
    if (env.nodeEnv === "test") return;

    const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
    const cleanRoute = req.originalUrl.split("?")[0] || "/";

    console.info(
      JSON.stringify({
        level: res.statusCode >= 500 ? "error" : "info",
        requestId,
        method: req.method,
        route: cleanRoute,
        status: res.statusCode,
        durationMs: Number(elapsedMs.toFixed(1)),
      })
    );
  });

  next();
};
