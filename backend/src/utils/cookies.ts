import type { CookieOptions } from "express";
import { env } from "../config/env";

export const ADMIN_COOKIE_NAME = "admin_token";

export const getAdminCookieOptions = (rememberMe = false): CookieOptions => ({
  httpOnly: true,
  sameSite: env.cookieSameSite,
  secure: env.nodeEnv === "production" || env.cookieSameSite === "none",
  path: "/",
  maxAge: rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
});

export const getClearAdminCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: env.cookieSameSite,
  secure: env.nodeEnv === "production" || env.cookieSameSite === "none",
  path: "/",
});
