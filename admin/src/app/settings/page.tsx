"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  RefreshCw,
  Save,
  Trash2,
  Truck,
  Upload,
  UserCheck,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { useCompany } from "@/components/providers/CompanyProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  changeAdminPassword,
  fetchCurrentAdmin,
  updateAdminProfile,
} from "@/lib/api/auth";
import { ApiClientError } from "@/lib/api/client";
import {
  deleteCompanyLogoFile,
  fetchAdminCompanySettings,
  resolveBackendAssetUrl,
  updateAdminCompanySettings,
  uploadCompanyLogoFile,
} from "@/lib/api/settings";
import type { AdminProfile } from "@/types/auth";
import type { AdminCompanySettings } from "@/types/settings";

export default function AdminSettingsPage() {
  const router = useRouter();
  const { refreshCompany } = useCompany();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [settings, setSettings] = useState<AdminCompanySettings | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [activeTab, setActiveTab] = useState<
    "all" | "branding" | "tracking" | "account"
  >("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Company form fields
  const [companyForm, setCompanyForm] = useState({
    companyName: "",
    tagline: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    supportEmail: "",
    websiteUrl: "",
    businessHours: "",
    description: "",
    gstNumber: "",
    registrationNumber: "",
    linkedin: "",
    instagram: "",
    facebook: "",
    x: "",
    trackingPrefix: "TRK",
    customerTrackingUrl: "",
    defaultSupportMessage: "",
    receiptFooter: "",
    receiptTerms: "",
  });

  const [isSavingCompany, setIsSavingCompany] = useState(false);
  const [companyFeedback, setCompanyFeedback] = useState<string | null>(null);
  const [companyError, setCompanyError] = useState<string | null>(null);

  // Logo upload states
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoFeedback, setLogoFeedback] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  // Admin profile states
  const [adminName, setAdminName] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password change states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const applySettingsToForm = useCallback((data: AdminCompanySettings) => {
    setSettings(data);
    setCompanyForm({
      companyName: data.companyName ?? "",
      tagline: data.tagline ?? "",
      address: data.address ?? "",
      city: data.city ?? "",
      state: data.state ?? "",
      pincode: data.pincode ?? "",
      phone: data.phone ?? "",
      supportEmail: data.supportEmail ?? "",
      websiteUrl: data.websiteUrl ?? "",
      businessHours: data.businessHours ?? "",
      description: data.description ?? "",
      gstNumber: data.gstNumber ?? "",
      registrationNumber: data.registrationNumber ?? "",
      linkedin: data.socialLinks?.linkedin ?? "",
      instagram: data.socialLinks?.instagram ?? "",
      facebook: data.socialLinks?.facebook ?? "",
      x: data.socialLinks?.x ?? "",
      trackingPrefix: data.trackingPrefix ?? "TRK",
      customerTrackingUrl: data.customerTrackingUrl ?? "",
      defaultSupportMessage: data.defaultSupportMessage ?? "",
      receiptFooter: data.receiptFooter ?? "",
      receiptTerms: data.receiptTerms ?? "",
    });
  }, []);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [settingsRes, meRes] = await Promise.all([
        fetchAdminCompanySettings(),
        fetchCurrentAdmin(),
      ]);
      applySettingsToForm(settingsRes);
      setAdminProfile(meRes);
      setAdminName(meRes.name);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(
        err instanceof Error
          ? err.message
          : "Unable to load settings from PostgreSQL."
      );
    } finally {
      setIsLoading(false);
    }
  }, [applySettingsToForm, router]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveCompany = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingCompany) return;

    setCompanyFeedback(null);
    setCompanyError(null);

    if (companyForm.companyName.trim().length < 2) {
      setCompanyError("Company name must be at least 2 characters.");
      return;
    }

    setIsSavingCompany(true);
    try {
      const res = await updateAdminCompanySettings({
        companyName: companyForm.companyName.trim(),
        tagline: companyForm.tagline.trim() || null,
        address: companyForm.address.trim() || null,
        city: companyForm.city.trim() || null,
        state: companyForm.state.trim() || null,
        pincode: companyForm.pincode.trim() || null,
        phone: companyForm.phone.trim() || null,
        supportEmail: companyForm.supportEmail.trim() || null,
        websiteUrl: companyForm.websiteUrl.trim() || null,
        businessHours: companyForm.businessHours.trim() || null,
        description: companyForm.description.trim() || null,
        gstNumber: companyForm.gstNumber.trim() || null,
        registrationNumber: companyForm.registrationNumber.trim() || null,
        socialLinks: {
          linkedin: companyForm.linkedin.trim() || null,
          instagram: companyForm.instagram.trim() || null,
          facebook: companyForm.facebook.trim() || null,
          x: companyForm.x.trim() || null,
        },
        trackingPrefix: companyForm.trackingPrefix.trim().toUpperCase(),
        customerTrackingUrl: companyForm.customerTrackingUrl.trim() || null,
        defaultSupportMessage: companyForm.defaultSupportMessage.trim() || null,
        receiptFooter: companyForm.receiptFooter.trim() || null,
        receiptTerms: companyForm.receiptTerms.trim() || null,
      });

      applySettingsToForm(res.settings);
      setCompanyFeedback(res.message);
      await refreshCompany();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setCompanyError(
        err instanceof Error ? err.message : "Unable to save company settings."
      );
    } finally {
      setIsSavingCompany(false);
    }
  };

  const handleLogoSelected = async (file: File | null) => {
    if (!file) return;
    setLogoFeedback(null);
    setLogoError(null);

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Logo file exceeds the 2 MB maximum upload limit.");
      return;
    }

    const allowed = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"]);
    if (!allowed.has(file.type.toLowerCase())) {
      setLogoError(
        "Only PNG, JPEG, or WEBP raster logos are accepted (SVG and executables are blocked)."
      );
      return;
    }

    setIsUploadingLogo(true);
    try {
      const res = await uploadCompanyLogoFile(file);
      applySettingsToForm(res.settings);
      setLogoFeedback(res.message);
      await refreshCompany();
    } catch (err) {
      setLogoError(
        err instanceof Error ? err.message : "Unable to upload company logo."
      );
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveLogo = async () => {
    setLogoFeedback(null);
    setLogoError(null);
    setIsUploadingLogo(true);
    try {
      const res = await deleteCompanyLogoFile();
      applySettingsToForm(res.settings);
      setLogoFeedback(res.message);
      await refreshCompany();
    } catch (err) {
      setLogoError(
        err instanceof Error ? err.message : "Unable to remove company logo."
      );
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleUpdateProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingProfile) return;

    setProfileFeedback(null);
    setProfileError(null);

    if (adminName.trim().length < 2) {
      setProfileError("Administrator name must be at least 2 characters.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await updateAdminProfile(adminName.trim());
      setAdminProfile(res.admin);
      setAdminName(res.admin.name);
      setProfileFeedback(res.message);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Unable to update admin profile."
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isChangingPassword) return;

    setPasswordFeedback(null);
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordFeedback(res.message);

      if (res.reauthenticationRequired) {
        window.setTimeout(() => {
          router.replace("/login");
        }, 1400);
      }
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : "Unable to update password."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const logoPreviewUrl = resolveBackendAssetUrl(settings?.logoUrl);

  const hasUnsavedCompanyChanges = Boolean(
    settings &&
      (companyForm.companyName !== (settings.companyName ?? "") ||
        companyForm.tagline !== (settings.tagline ?? "") ||
        companyForm.address !== (settings.address ?? "") ||
        companyForm.city !== (settings.city ?? "") ||
        companyForm.state !== (settings.state ?? "") ||
        companyForm.pincode !== (settings.pincode ?? "") ||
        companyForm.phone !== (settings.phone ?? "") ||
        companyForm.supportEmail !== (settings.supportEmail ?? "") ||
        companyForm.websiteUrl !== (settings.websiteUrl ?? "") ||
        companyForm.businessHours !== (settings.businessHours ?? "") ||
        companyForm.description !== (settings.description ?? "") ||
        companyForm.gstNumber !== (settings.gstNumber ?? "") ||
        companyForm.registrationNumber !== (settings.registrationNumber ?? "") ||
        companyForm.trackingPrefix !== (settings.trackingPrefix ?? "TRK") ||
        companyForm.customerTrackingUrl !== (settings.customerTrackingUrl ?? "") ||
        companyForm.defaultSupportMessage !==
          (settings.defaultSupportMessage ?? "") ||
        companyForm.receiptFooter !== (settings.receiptFooter ?? "") ||
        companyForm.receiptTerms !== (settings.receiptTerms ?? ""))
  );

  return (
    <AdminLayout
      pageTitle="Company & Account Settings"
      breadcrumb={["Dashboard", "Settings"]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Company Branding &amp; System Settings
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Configure dynamic company profile, tracking ID prefix, AWB receipt text, and administrator credentials.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={isLoading}
            onClick={() => void loadAll()}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
            />
            Reload Settings
          </Button>
        </div>

        {loadError ? (
          <Card className="border-red-200 p-6">
            <div className="flex items-center justify-between gap-3 text-sm text-red-700">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {loadError}
              </span>
              <Button variant="outline" size="sm" onClick={() => void loadAll()}>
                Retry
              </Button>
            </div>
          </Card>
        ) : isLoading ? (
          <Card className="p-10 text-center text-xs text-zinc-500">
            Loading company configuration and administrator profile...
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Responsive Settings Tabs & Unsaved Changes Indicator */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Settings sections"
                className="flex flex-wrap gap-1.5 rounded-2xl border border-border-subtle bg-white p-1.5"
              >
                {[
                  { id: "all" as const, label: "All Sections" },
                  { id: "branding" as const, label: "Branding & Profile" },
                  { id: "tracking" as const, label: "Tracking & Receipts" },
                  { id: "account" as const, label: "Account & Security" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[36px] cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      activeTab === tab.id
                        ? "bg-charcoal text-white"
                        : "text-zinc-600 hover:bg-surface-muted hover:text-charcoal"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {hasUnsavedCompanyChanges ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Unsaved company changes
                </span>
              ) : null}
            </div>

            {/* Section 1: Company Logo Branding */}
            <Card
              className={`p-6 ${
                activeTab === "all" || activeTab === "branding" ? "" : "hidden"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                    <ImageIcon className="h-4 w-4 text-accent" />
                    Company Logo &amp; Visual Identity
                  </div>
                  <p className="max-w-xl text-xs text-zinc-500">
                    Uploaded logos propagate automatically to the Customer website, Admin console, printable AWB receipts, and server-generated PDFs. Accepted formats: PNG or JPEG (recommended for PDF receipts) and WEBP, up to 2 MB.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-canvas p-2">
                    {logoPreviewUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={logoPreviewUrl}
                        alt={settings?.companyName ?? "Company Logo"}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[11px] font-medium text-zinc-400">
                        No Logo
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        void handleLogoSelected(e.target.files?.[0] ?? null)
                      }
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isUploadingLogo}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {isUploadingLogo
                        ? "Uploading..."
                        : settings?.hasLogo
                          ? "Replace Logo"
                          : "Upload Logo"}
                    </Button>

                    {settings?.hasLogo ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isUploadingLogo}
                        onClick={() => void handleRemoveLogo()}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Logo
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>

              {logoError ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{logoError}</span>
                </div>
              ) : null}
              {logoFeedback ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{logoFeedback}</span>
                </div>
              ) : null}
            </Card>

            {/* Section 2 & 3: Company Profile + Tracking & Receipt Form */}
            <form
              id="company-settings-form"
              onSubmit={(e) => void handleSaveCompany(e)}
              className={`space-y-6 ${
                activeTab === "account" ? "hidden" : ""
              }`}
            >
              <Card
                className={`p-6 ${
                  activeTab === "all" || activeTab === "branding"
                    ? ""
                    : "hidden"
                }`}
              >
                <div className="mb-5 flex items-center gap-2 border-b border-border-subtle pb-4">
                  <Building2 className="h-4 w-4 text-accent" />
                  <div>
                    <h2 className="text-sm font-semibold text-charcoal">
                      Company Profile &amp; Contact Information
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Leave optional registration fields blank if not applicable; blank fields will never display fabricated values.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Input
                    label="Company Name *"
                    required
                    value={companyForm.companyName}
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        companyName: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Company Tagline"
                    value={companyForm.tagline}
                    placeholder="Precision Courier & Parcel Logistics"
                    onChange={(e) =>
                      setCompanyForm((p) => ({ ...p, tagline: e.target.value }))
                    }
                  />
                  <Input
                    label="Business Hours"
                    value={companyForm.businessHours}
                    placeholder="Mon–Sat, 9:00 AM – 7:00 PM IST"
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        businessHours: e.target.value,
                      }))
                    }
                  />

                  <div className="sm:col-span-2 lg:col-span-3">
                    <Input
                      label="Street Address"
                      value={companyForm.address}
                      onChange={(e) =>
                        setCompanyForm((p) => ({
                          ...p,
                          address: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <Input
                    label="City"
                    value={companyForm.city}
                    onChange={(e) =>
                      setCompanyForm((p) => ({ ...p, city: e.target.value }))
                    }
                  />
                  <Input
                    label="State"
                    value={companyForm.state}
                    onChange={(e) =>
                      setCompanyForm((p) => ({ ...p, state: e.target.value }))
                    }
                  />
                  <Input
                    label="Pincode (6 digits)"
                    value={companyForm.pincode}
                    placeholder="452001"
                    onChange={(e) =>
                      setCompanyForm((p) => ({ ...p, pincode: e.target.value }))
                    }
                  />

                  <Input
                    label="Contact Number"
                    value={companyForm.phone}
                    placeholder="+91 731 000 0000"
                    onChange={(e) =>
                      setCompanyForm((p) => ({ ...p, phone: e.target.value }))
                    }
                  />
                  <Input
                    label="Support Email"
                    type="email"
                    value={companyForm.supportEmail}
                    placeholder="support@company.com"
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        supportEmail: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Website URL"
                    type="url"
                    value={companyForm.websiteUrl}
                    placeholder="https://company.com"
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        websiteUrl: e.target.value,
                      }))
                    }
                  />

                  <Input
                    label="GST Number (Optional)"
                    value={companyForm.gstNumber}
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        gstNumber: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Registration Number (Optional)"
                    value={companyForm.registrationNumber}
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        registrationNumber: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="LinkedIn URL (Optional)"
                    type="url"
                    value={companyForm.linkedin}
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        linkedin: e.target.value,
                      }))
                    }
                  />

                  <Input
                    label="Instagram URL (Optional)"
                    type="url"
                    value={companyForm.instagram}
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        instagram: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Facebook URL (Optional)"
                    type="url"
                    value={companyForm.facebook}
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        facebook: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="X / Twitter URL (Optional)"
                    type="url"
                    value={companyForm.x}
                    onChange={(e) =>
                      setCompanyForm((p) => ({ ...p, x: e.target.value }))
                    }
                  />

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                      Company Description
                    </label>
                    <textarea
                      rows={2}
                      value={companyForm.description}
                      onChange={(e) =>
                        setCompanyForm((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Brief overview displayed in the Customer website footer and About section."
                      className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-accent"
                    />
                  </div>
                </div>
              </Card>

              <Card
                className={`p-6 ${
                  activeTab === "all" || activeTab === "tracking"
                    ? ""
                    : "hidden"
                }`}
              >
                <div className="mb-5 flex items-center gap-2 border-b border-border-subtle pb-4">
                  <Truck className="h-4 w-4 text-accent" />
                  <div>
                    <h2 className="text-sm font-semibold text-charcoal">
                      Tracking &amp; AWB Receipt Configuration
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Tracking prefix changes apply only to newly generated tracking IDs; existing records never change.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Tracking Number Prefix (2–8 chars)"
                    value={companyForm.trackingPrefix}
                    hint="Allowed: uppercase letters, digits, hyphens (e.g. TRK, CR, SM)."
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        trackingPrefix: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                  <Input
                    label="Customer Tracking Website URL"
                    type="url"
                    value={companyForm.customerTrackingUrl}
                    hint="Used to encode QR codes on AWB receipts (must be network-accessible for mobile scans)."
                    onChange={(e) =>
                      setCompanyForm((p) => ({
                        ...p,
                        customerTrackingUrl: e.target.value,
                      }))
                    }
                  />

                  <div className="sm:col-span-2">
                    <Input
                      label="Default Customer Support Message"
                      value={companyForm.defaultSupportMessage}
                      placeholder="Need assistance with delivery? Contact our support desk with your tracking ID."
                      onChange={(e) =>
                        setCompanyForm((p) => ({
                          ...p,
                          defaultSupportMessage: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                      Receipt Footer Message
                    </label>
                    <textarea
                      rows={3}
                      value={companyForm.receiptFooter}
                      onChange={(e) =>
                        setCompanyForm((p) => ({
                          ...p,
                          receiptFooter: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs text-charcoal outline-none transition focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                      Receipt Terms &amp; Conditions
                    </label>
                    <textarea
                      rows={3}
                      value={companyForm.receiptTerms}
                      onChange={(e) =>
                        setCompanyForm((p) => ({
                          ...p,
                          receiptTerms: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs text-charcoal outline-none transition focus:border-accent"
                    />
                  </div>
                </div>

                {companyError ? (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{companyError}</span>
                  </div>
                ) : null}
                {companyFeedback ? (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{companyFeedback}</span>
                  </div>
                ) : null}

                <div className="mt-5 flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-zinc-500">
                    Changes propagate immediately to public branding and receipts.
                  </p>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={isSavingCompany}
                    className="w-full sm:w-auto"
                  >
                    <Save className="h-4 w-4" />
                    {isSavingCompany ? "Saving Settings..." : "Save Company Settings"}
                  </Button>
                </div>
              </Card>
            </form>

            {activeTab === "branding" ? (
              <div className="flex justify-end">
                <Button
                  type="submit"
                  form="company-settings-form"
                  variant="primary"
                  size="md"
                  disabled={isSavingCompany}
                  className="w-full sm:w-auto"
                >
                  <Save className="h-4 w-4" />
                  {isSavingCompany ? "Saving Settings..." : "Save Company Profile"}
                </Button>
              </div>
            ) : null}

            {/* Section 4: Admin Profile & Password Security */}
            <div
              className={`grid grid-cols-1 gap-6 lg:grid-cols-2 ${
                activeTab === "all" || activeTab === "account" ? "" : "hidden"
              }`}
            >
              {/* Admin Profile */}
              <Card className="p-6">
                <div className="mb-5 flex items-center gap-2 border-b border-border-subtle pb-4">
                  <UserCheck className="h-4 w-4 text-accent" />
                  <div>
                    <h2 className="text-sm font-semibold text-charcoal">
                      Administrator Profile
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Update the display name recorded on tracking audit events.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => void handleUpdateProfile(e)}
                  className="space-y-4"
                >
                  <Input
                    label="Administrator Email"
                    value={adminProfile?.email ?? ""}
                    disabled
                    hint="Account email cannot be modified from the console."
                  />
                  <Input
                    label="Administrator Name *"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                  />

                  {profileError ? (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  ) : null}
                  {profileFeedback ? (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{profileFeedback}</span>
                    </div>
                  ) : null}

                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isSavingProfile}
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isSavingProfile ? "Saving..." : "Update Profile"}
                    </Button>
                  </div>
                </form>
              </Card>

              {/* Change Password */}
              <Card className="p-6">
                <div className="mb-5 flex items-center justify-between gap-2 border-b border-border-subtle pb-4">
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-accent" />
                    <div>
                      <h2 className="text-sm font-semibold text-charcoal">
                        Change Password
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Rotating your password revokes all active JWT sessions.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-charcoal"
                  >
                    {showPasswords ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Show
                      </>
                    )}
                  </button>
                </div>

                <form
                  onSubmit={(e) => void handleChangePassword(e)}
                  className="space-y-4"
                >
                  <Input
                    label="Current Password *"
                    type={showPasswords ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                  <Input
                    label="New Password *"
                    type={showPasswords ? "text" : "password"}
                    required
                    hint="At least 8 characters with uppercase, lowercase, and a number."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <Input
                    label="Confirm New Password *"
                    type={showPasswords ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />

                  {passwordError ? (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{passwordError}</span>
                    </div>
                  ) : null}
                  {passwordFeedback ? (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{passwordFeedback}</span>
                    </div>
                  ) : null}

                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isChangingPassword}
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      {isChangingPassword ? "Updating..." : "Update Password"}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
