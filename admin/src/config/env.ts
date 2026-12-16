function normalizeApiBaseUrl(raw?: string): string {
  const cleaned = raw?.trim().replace(/\/+$/, "");
  if (!cleaned) return "http://localhost:5000/api";
  return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
}

export const adminEnv = {
  apiBaseUrl: normalizeApiBaseUrl(
    process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL
  ),
  customerBaseUrl:
    process.env.NEXT_PUBLIC_CUSTOMER_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000",
  brandNameOverride: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || undefined,
  brandTaglineOverride: process.env.NEXT_PUBLIC_BRAND_TAGLINE?.trim() || undefined,
} as const;
