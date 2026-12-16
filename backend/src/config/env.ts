import dotenv from "dotenv";
import path from "path";

dotenv.config();

const parsePort = (rawPort: string | undefined, fallback: number): number => {
  if (!rawPort) return fallback;
  const parsed = Number(rawPort);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const parseOrigins = (
  rawOrigins: string | undefined,
  fallbacks: string[]
): string[] => {
  if (!rawOrigins) return fallbacks;
  return rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const customerPublicUrl =
  process.env.CUSTOMER_PUBLIC_URL?.trim().replace(/\/+$/, "") ||
  "http://localhost:3000";

const adminPublicUrl =
  process.env.ADMIN_PUBLIC_URL?.trim().replace(/\/+$/, "") ||
  "http://localhost:3001";

const parseCookieSameSite = (
  raw: string | undefined
): "lax" | "strict" | "none" => {
  const val = raw?.trim().toLowerCase();
  if (val === "strict" || val === "none" || val === "lax") {
    return val;
  }
  return "lax";
};

const rawCors =
  process.env.CORS_ALLOWED_ORIGINS ?? process.env.CORS_ORIGIN ?? undefined;

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: parsePort(process.env.PORT, 5000),
  customerPublicUrl,
  adminPublicUrl,
  corsOrigins: parseOrigins(rawCors, [customerPublicUrl, adminPublicUrl]),
  uploadDirectory: path.resolve(
    process.cwd(),
    process.env.UPLOAD_DIRECTORY?.trim() || "uploads"
  ),
  databaseUrl: process.env.DATABASE_URL?.trim() || undefined,
  jwtSecret: process.env.JWT_SECRET?.trim() || undefined,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "1d",
  cookieSameSite: parseCookieSameSite(process.env.COOKIE_SAMESITE),
} as const;

export const requireEnv = (value: string | undefined, name: string): string => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const validateRuntimeEnv = (): void => {
  if (env.nodeEnv === "production") {
    requireEnv(env.databaseUrl, "DATABASE_URL");
    const secret = requireEnv(env.jwtSecret, "JWT_SECRET");
    if (
      secret.length < 32 ||
      secret.includes("replace-with") ||
      secret.includes("example")
    ) {
      throw new Error(
        "JWT_SECRET must be a strong random secret (>= 32 characters) in production."
      );
    }
    if (env.corsOrigins.includes("*")) {
      throw new Error(
        "CORS_ALLOWED_ORIGINS cannot contain wildcard '*' when credentials are enabled."
      );
    }
    return;
  }

  if (!env.databaseUrl) {
    console.warn("[Env Warning] DATABASE_URL is not set in backend/.env.");
  }
  if (!env.jwtSecret) {
    console.warn("[Env Warning] JWT_SECRET is not set in backend/.env.");
  }
};
