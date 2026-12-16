export const adminEnv = {
  apiBaseUrl:
    (
      process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL
    )?.replace(/\/+$/, "") || "http://localhost:5000/api",
  customerBaseUrl:
    process.env.NEXT_PUBLIC_CUSTOMER_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000",
  brandNameOverride: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || undefined,
  brandTaglineOverride: process.env.NEXT_PUBLIC_BRAND_TAGLINE?.trim() || undefined,
} as const;
