export interface SocialLinksMap {
  linkedin?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  x?: string | null;
}

export interface AdminCompanySettings {
  id: string;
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
  gstNumber: string | null;
  registrationNumber: string | null;
  socialLinks: SocialLinksMap | null;
  trackingPrefix: string;
  customerTrackingUrl: string;
  defaultSupportMessage: string | null;
  receiptFooter: string | null;
  receiptTerms: string | null;
  createdAt: string;
  updatedAt: string;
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
  socialLinks: SocialLinksMap | null;
  customerTrackingUrl: string;
  defaultSupportMessage: string | null;
  receiptFooter: string | null;
  receiptTerms: string | null;
  updatedAt: string;
}

export interface UpdateCompanySettingsPayload {
  companyName?: string;
  tagline?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  phone?: string | null;
  supportEmail?: string | null;
  websiteUrl?: string | null;
  businessHours?: string | null;
  description?: string | null;
  gstNumber?: string | null;
  registrationNumber?: string | null;
  socialLinks?: SocialLinksMap | null;
  trackingPrefix?: string;
  customerTrackingUrl?: string | null;
  defaultSupportMessage?: string | null;
  receiptFooter?: string | null;
  receiptTerms?: string | null;
}
