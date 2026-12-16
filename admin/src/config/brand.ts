import { adminEnv } from "./env";

export interface BrandConfig {
  name: string;
  shortName: string;
  tagline: string;
}

export const brandConfig: BrandConfig = {
  name: adminEnv.brandNameOverride ?? "Meridian",
  shortName: "MC",
  tagline:
    adminEnv.brandTaglineOverride ?? "Precision Courier & Parcel Logistics",
};
