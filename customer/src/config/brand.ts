import { frontendEnv } from "./env";

/**
 * Editable brand configuration.
 * Replace the company name, tagline, contact details, and tracking prefix
 * once final client branding assets are supplied.
 */
export interface BrandConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  trackingPrefix: string;
  supportEmail: string;
  supportPhone: string;
  headquarters: string;
}

export const brandConfig: BrandConfig = {
  name: frontendEnv.brandNameOverride ?? "Meridian",
  shortName: "MC",
  tagline:
    frontendEnv.brandTaglineOverride ?? "Precision Courier & Parcel Logistics",
  description:
    "Fast, reliable, and transparent courier delivery with milestone-verified shipment tracking from pickup to doorstep.",
  trackingPrefix: "TRK",
  supportEmail: "dispatch@meridiancourier.example",
  supportPhone: "+1 (800) 555-0194",
  headquarters: "Operations Center · Suite 400, Commerce District",
};
