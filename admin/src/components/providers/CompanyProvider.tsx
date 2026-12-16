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
import { adminEnv } from "@/config/env";
import {
  fetchPublicCompanyBranding,
  resolveBackendAssetUrl,
} from "@/lib/api/settings";
import type { PublicCompanyBranding } from "@/types/settings";

interface CompanyContextValue {
  company: PublicCompanyBranding;
  logoSrc: string | null;
  isLoaded: boolean;
  refreshCompany: () => Promise<void>;
}

const DEFAULT_PUBLIC_BRANDING: PublicCompanyBranding = {
  companyName: brandConfig.name,
  tagline: brandConfig.tagline,
  hasLogo: false,
  logoUrl: null,
  address: null,
  city: null,
  state: null,
  pincode: null,
  phone: null,
  supportEmail: null,
  websiteUrl: null,
  businessHours: null,
  description: null,
  socialLinks: null,
  customerTrackingUrl: adminEnv.customerBaseUrl,
  defaultSupportMessage: null,
  receiptFooter: null,
  receiptTerms: null,
  updatedAt: "",
};

const CompanyContext = createContext<CompanyContextValue>({
  company: DEFAULT_PUBLIC_BRANDING,
  logoSrc: null,
  isLoaded: false,
  refreshCompany: async () => undefined,
});

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [company, setCompany] = useState<PublicCompanyBranding>(
    DEFAULT_PUBLIC_BRANDING
  );
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshCompany = useCallback(async () => {
    try {
      const data = await fetchPublicCompanyBranding();
      setCompany(data);
    } catch {
      // Keep fallback brandConfig if API is temporarily unreachable
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshCompany();
  }, [refreshCompany]);

  const logoSrc = useMemo(
    () => resolveBackendAssetUrl(company.logoUrl),
    [company.logoUrl]
  );

  const value = useMemo<CompanyContextValue>(
    () => ({
      company,
      logoSrc,
      isLoaded,
      refreshCompany,
    }),
    [company, logoSrc, isLoaded, refreshCompany]
  );

  return (
    <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>
  );
}

export function useCompany(): CompanyContextValue {
  return useContext(CompanyContext);
}
