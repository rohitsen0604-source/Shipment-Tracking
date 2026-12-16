"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { brandConfig } from "@/config/brand";
import {
  fetchPublicCompanyBranding,
  resolveCustomerAssetUrl,
  type PublicCompanyBranding,
} from "@/lib/api/company";

export interface ResolvedCustomerBranding {
  companyName: string;
  tagline: string;
  description: string;
  logoSrc: string | null;
  supportEmail: string;
  supportPhone: string;
  headquarters: string;
  businessHours: string | null;
  websiteUrl: string | null;
  defaultSupportMessage: string | null;
  socialLinks: PublicCompanyBranding["socialLinks"];
  isLoaded: boolean;
}

const DEFAULT_RESOLVED: ResolvedCustomerBranding = {
  companyName: brandConfig.name,
  tagline: brandConfig.tagline,
  description: brandConfig.description,
  logoSrc: null,
  supportEmail: brandConfig.supportEmail,
  supportPhone: brandConfig.supportPhone,
  headquarters: brandConfig.headquarters,
  businessHours: null,
  websiteUrl: null,
  defaultSupportMessage: null,
  socialLinks: null,
  isLoaded: false,
};

const CompanyContext = createContext<ResolvedCustomerBranding>(DEFAULT_RESOLVED);

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [remote, setRemote] = useState<PublicCompanyBranding | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadBranding = useCallback(async () => {
    try {
      const data = await fetchPublicCompanyBranding();
      setRemote(data);
    } catch {
      // Keep brandConfig defaults if backend is offline
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadBranding();
  }, [loadBranding]);

  const value = useMemo<ResolvedCustomerBranding>(() => {
    if (!remote) {
      return { ...DEFAULT_RESOLVED, isLoaded };
    }

    const locationParts = [
      remote.address,
      remote.city,
      remote.state,
      remote.pincode,
    ]
      .map((part) => (part ?? "").trim())
      .filter(Boolean);

    return {
      companyName: remote.companyName || brandConfig.name,
      tagline: remote.tagline || brandConfig.tagline,
      description: remote.description || brandConfig.description,
      logoSrc: resolveCustomerAssetUrl(remote.logoUrl),
      supportEmail: remote.supportEmail || brandConfig.supportEmail,
      supportPhone: remote.phone || brandConfig.supportPhone,
      headquarters:
        locationParts.length > 0
          ? locationParts.join(", ")
          : brandConfig.headquarters,
      businessHours: remote.businessHours,
      websiteUrl: remote.websiteUrl,
      defaultSupportMessage: remote.defaultSupportMessage,
      socialLinks: remote.socialLinks,
      isLoaded,
    };
  }, [isLoaded, remote]);

  return (
    <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>
  );
}

export function useCustomerCompany(): ResolvedCustomerBranding {
  return useContext(CompanyContext);
}
