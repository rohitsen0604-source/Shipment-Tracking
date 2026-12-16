import jwt, { type SignOptions } from "jsonwebtoken";
import { env, requireEnv } from "../config/env";
import { AppError } from "../middleware/errorHandler";

export interface AdminTokenPayload {
  sub: string;
  email: string;
  tv?: number;
}

export const signAdminToken = (
  payload: AdminTokenPayload,
  expiresInOverride?: string
): string => {
  const secret = requireEnv(env.jwtSecret, "JWT_SECRET");
  const options: SignOptions = {
    expiresIn: (expiresInOverride ?? env.jwtExpiresIn) as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, secret, options);
};

export const verifyAdminToken = (token: string): AdminTokenPayload => {
  if (!env.jwtSecret) {
    throw new AppError(
      "JWT authentication is not configured on the server.",
      500,
      "AUTH_CONFIG_ERROR"
    );
  }

  const decoded = jwt.verify(token, env.jwtSecret);
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.sub !== "string" ||
    typeof decoded.email !== "string"
  ) {
    throw new AppError("Malformed authentication token.", 401, "INVALID_TOKEN");
  }

  return {
    sub: decoded.sub,
    email: decoded.email,
    tv: typeof decoded.tv === "number" ? decoded.tv : undefined,
  };
};
