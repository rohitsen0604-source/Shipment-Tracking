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

const INITIAL_LOADING_BRANDING: ResolvedCustomerBranding = {
  companyName: "",
  tagline: "",
  description: "",
  logoSrc: null,
  supportEmail: "",
  supportPhone: "",
  headquarters: "",
  businessHours: null,
  websiteUrl: null,
  defaultSupportMessage: null,
  socialLinks: null,
  isLoaded: false,
};

const CompanyContext = createContext<ResolvedCustomerBranding>(
  INITIAL_LOADING_BRANDING
);

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [remote, setRemote] = useState<PublicCompanyBranding | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadBranding = useCallback(async () => {
    try {
      const data = await fetchPublicCompanyBranding();
      setRemote(data);
    } catch {
      // Leave unconfigured if backend is temporarily unreachable
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadBranding();
  }, [loadBranding]);

  const value = useMemo<ResolvedCustomerBranding>(() => {
    if (!remote) {
      return { ...INITIAL_LOADING_BRANDING, isLoaded };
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
      companyName: remote.companyName.trim(),
      tagline: (remote.tagline ?? "").trim(),
      description: (remote.description ?? "").trim(),
      logoSrc: resolveCustomerAssetUrl(remote.logoUrl),
      supportEmail: (remote.supportEmail ?? "").trim(),
      supportPhone: (remote.phone ?? "").trim(),
      headquarters: locationParts.join(", "),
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
