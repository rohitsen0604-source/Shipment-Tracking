import { frontendEnv } from "@/config/env";
import { apiClient } from "./client";

export interface PublicSocialLinks {
  linkedin?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  x?: string | null;
}

export interface PublicCompanyBranding {
  companyName: string;
  tagline: string | null;
  hasLogo: boolean;
  logoUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  supportEmail: string | null;
  websiteUrl: string | null;
  businessHours: string | null;
  description: string | null;
  socialLinks: PublicSocialLinks | null;
  customerTrackingUrl: string;
  defaultSupportMessage: string | null;
  receiptFooter: string | null;
  receiptTerms: string | null;
  updatedAt: string;
}

export function resolveCustomerAssetUrl(
  pathOrUrl: string | null | undefined
): string | null {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const backendOrigin = frontendEnv.apiBaseUrl.replace(/\/api$/, "");
  return `${backendOrigin}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export async function fetchPublicCompanyBranding(): Promise<PublicCompanyBranding> {
  const data = await apiClient.get<{ company: PublicCompanyBranding }>(
    "/public/company",
    { cache: "no-store" }
  );
  return data.company;
}
