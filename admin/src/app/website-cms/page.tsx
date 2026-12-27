"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileEdit,
  HelpCircle,
  Home,
  Info,
  RefreshCw,
  Save,
  Truck,
} from "lucide-react";
import { FaqsManager } from "@/components/cms/FaqsManager";
import { ServicesManager } from "@/components/cms/ServicesManager";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { useCompany } from "@/components/providers/CompanyProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ApiClientError } from "@/lib/api/client";
import { fetchAdminCmsBundle, updateAdminWebsiteContent } from "@/lib/api/cms";
import type {
  CourierServiceDto,
  WebsiteContentDto,
  WebsiteFaqDto,
} from "@/types/cms";

type CmsTab = "home" | "services" | "about" | "support-track" | "faqs";

const TABS: Array<{ id: CmsTab; label: string; icon: typeof Home }> = [
  { id: "home", label: "Home Page", icon: Home },
  { id: "services", label: "Services Modules", icon: Truck },
  { id: "about", label: "About Us Page", icon: Info },
  { id: "support-track", label: "Track, Support & Contact", icon: FileEdit },
  { id: "faqs", label: "FAQs Module", icon: HelpCircle },
];

export default function AdminWebsiteCmsPage() {
  const router = useRouter();
  const { company } = useCompany();

  const [activeTab, setActiveTab] = useState<CmsTab>("home");
  const [content, setContent] = useState<WebsiteContentDto | null>(null);
  const [services, setServices] = useState<CourierServiceDto[]>([]);
  const [faqs, setFaqs] = useState<WebsiteFaqDto[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadCms = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const bundle = await fetchAdminCmsBundle();
      setContent(bundle.content);
      setServices(bundle.services);
      setFaqs(bundle.faqs);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(
        err instanceof Error
          ? err.message
          : "Unable to load Website CMS data."
      );
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadCms();
  }, [loadCms]);

  const handleSaveContent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!content || isSaving) return;

    setIsSaving(true);
    setSaveFeedback(null);
    setSaveError(null);

    try {
      const {
        id: _id,
        createdAt: _createdAt,
        updatedAt: _updatedAt,
        ...editableFields
      } = content;
      void _id;
      void _createdAt;
      void _updatedAt;

      const res = await updateAdminWebsiteContent(editableFields);
      setContent(res.content);
      setSaveFeedback(res.message);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setSaveError(
        err instanceof Error ? err.message : "Unable to save page content."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const customerBaseUrl = (
    company.customerTrackingUrl || "http://localhost:3000"
  ).replace(/\/+$/, "");

  return (
    <AdminLayout
      pageTitle="Website CMS & Modules"
      breadcrumb={["Dashboard", "Website CMS"]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Website Pages &amp; Content Management
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Manage every section, service module, workflow step, and FAQ across your Customer website.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={customerBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3.5 text-xs font-semibold text-charcoal hover:border-accent hover:text-accent"
            >
              <ExternalLink className="h-3.5 w-3.5 text-accent" />
              Open Customer Website
            </a>
            <Button
              variant="ghost"
              size="sm"
              disabled={isLoading}
              onClick={() => void loadCms()}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              Reload CMS
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Website CMS modules"
          className="flex flex-wrap gap-1.5 rounded-2xl border border-border-subtle bg-white p-1.5"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setSaveFeedback(null);
                  setSaveError(null);
                  setActiveTab(tab.id);
                }}
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-charcoal text-white"
                    : "text-zinc-600 hover:bg-surface-muted hover:text-charcoal"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-accent" : ""}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {loadError ? (
          <Card className="border-red-200 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-red-700">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {loadError}
              </span>
              <Button variant="outline" size="sm" onClick={() => void loadCms()}>
                Retry
              </Button>
            </div>
          </Card>
        ) : isLoading || !content ? (
          <Card className="p-10 text-center text-xs text-zinc-500">
            Loading website CMS configuration...
          </Card>
        ) : (
          <div className="space-y-6">
            {saveError ? (
              <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{saveError}</span>
              </div>
            ) : null}

            {saveFeedback ? (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{saveFeedback}</span>
              </div>
            ) : null}

            {/* Page Content Form (Home / Services Page Header / About / Track+Support+Contact) */}
            {activeTab !== "faqs" ? (
              <form
                onSubmit={(e) => void handleSaveContent(e)}
                className="space-y-6"
              >
                {activeTab === "home" ? (
                  <>
                    {/* Home Hero Card */}
                    <Card className="p-6">
                      <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                        Home Page — Hero Section &amp; Stat Strip
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="sm:col-span-2">
                          <Input
                            label="Eyebrow Label"
                            required
                            value={content.heroEyebrow}
                            onChange={(e) =>
                              setContent((p) =>
                                p ? { ...p, heroEyebrow: e.target.value } : p
                              )
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Input
                            label="Tracking Search Placeholder"
                            required
                            value={content.heroSearchPlaceholder}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? { ...p, heroSearchPlaceholder: e.target.value }
                                  : p
                              )
                            }
                          />
                        </div>
                        <Input
                          label="Headline Line 1"
                          required
                          value={content.heroTitleLine1}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, heroTitleLine1: e.target.value } : p
                            )
                          }
                        />
                        <Input
                          label="Headline Line 2"
                          required
                          value={content.heroTitleLine2}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, heroTitleLine2: e.target.value } : p
                            )
                          }
                        />
                        <Input
                          label="Accent Word (Orange)"
                          required
                          value={content.heroTitleAccent}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, heroTitleAccent: e.target.value } : p
                            )
                          }
                        />
                        <div className="sm:col-span-2 lg:col-span-4">
                          <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                            Hero Supporting Description
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={content.heroDescription}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? { ...p, heroDescription: e.target.value }
                                  : p
                              )
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>
                      </div>

                      <div className="mt-5 border-t border-border-subtle pt-4">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                          Hero Highlights Strip (3 Items)
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {content.heroStats.map((stat, idx) => (
                            <div
                              key={idx}
                              className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-3"
                            >
                              <Input
                                label={`Stat #${idx + 1} Value`}
                                required
                                value={stat.value}
                                onChange={(e) =>
                                  setContent((p) => {
                                    if (!p) return p;
                                    const next = [...p.heroStats];
                                    next[idx] = { ...next[idx], value: e.target.value };
                                    return { ...p, heroStats: next };
                                  })
                                }
                              />
                              <Input
                                label="Label"
                                required
                                value={stat.label}
                                onChange={(e) =>
                                  setContent((p) => {
                                    if (!p) return p;
                                    const next = [...p.heroStats];
                                    next[idx] = { ...next[idx], label: e.target.value };
                                    return { ...p, heroStats: next };
                                  })
                                }
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </Card>

                    {/* Home Services Heading & How It Works */}
                    <Card className="p-6">
                      <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                        Home Page — Services Section &amp; How It Works
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input
                          label="Services Section Eyebrow"
                          required
                          value={content.servicesEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, servicesEyebrow: e.target.value } : p
                            )
                          }
                        />
                        <Input
                          label="Services Section Heading"
                          required
                          value={content.servicesTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, servicesTitle: e.target.value } : p
                            )
                          }
                        />
                        <div className="sm:col-span-2">
                          <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                            Services Section Subtitle
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={content.servicesDescription}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? { ...p, servicesDescription: e.target.value }
                                  : p
                              )
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>

                        <Input
                          label="How It Works Eyebrow"
                          required
                          value={content.howItWorksEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, howItWorksEyebrow: e.target.value }
                                : p
                            )
                          }
                        />
                        <Input
                          label="How It Works Heading"
                          required
                          value={content.howItWorksTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, howItWorksTitle: e.target.value } : p
                            )
                          }
                        />
                        <div className="sm:col-span-2">
                          <Input
                            label="How It Works Subtitle"
                            required
                            value={content.howItWorksSubtitle}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? { ...p, howItWorksSubtitle: e.target.value }
                                  : p
                              )
                            }
                          />
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {content.howItWorksSteps.map((step, idx) => (
                          <div
                            key={idx}
                            className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-3"
                          >
                            <Input
                              label={`Step ${step.step} Title`}
                              required
                              value={step.title}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.howItWorksSteps];
                                  next[idx] = {
                                    ...next[idx],
                                    title: e.target.value,
                                  };
                                  return { ...p, howItWorksSteps: next };
                                })
                              }
                            />
                            <label className="block text-[11px] font-semibold text-zinc-600">
                              Description
                            </label>
                            <textarea
                              rows={3}
                              required
                              value={step.description}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.howItWorksSteps];
                                  next[idx] = {
                                    ...next[idx],
                                    description: e.target.value,
                                  };
                                  return { ...p, howItWorksSteps: next };
                                })
                              }
                              className="w-full rounded-xl border border-border-subtle bg-white px-2.5 py-1.5 text-xs text-charcoal outline-none focus:border-accent"
                            />
                          </div>
                        ))}
                      </div>
                    </Card>

                    {/* Why Choose Us */}
                    <Card className="p-6">
                      <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                        Home Page — Why Choose Us Section
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Input
                          label="Section Eyebrow"
                          required
                          value={content.whyChooseEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, whyChooseEyebrow: e.target.value } : p
                            )
                          }
                        />
                        <Input
                          label="Section Heading"
                          required
                          value={content.whyChooseTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, whyChooseTitle: e.target.value } : p
                            )
                          }
                        />
                        <Input
                          label="Button CTA Label"
                          required
                          value={content.whyChooseCtaLabel}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, whyChooseCtaLabel: e.target.value }
                                : p
                            )
                          }
                        />
                        <div className="sm:col-span-3">
                          <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                            Dark Card Supporting Text
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={content.whyChooseDescription}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? {
                                      ...p,
                                      whyChooseDescription: e.target.value,
                                    }
                                  : p
                              )
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {content.whyChooseItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-3.5"
                          >
                            <Input
                              label={`Feature Card #${idx + 1} Title`}
                              required
                              value={item.title}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.whyChooseItems];
                                  next[idx] = {
                                    ...next[idx],
                                    title: e.target.value,
                                  };
                                  return { ...p, whyChooseItems: next };
                                })
                              }
                            />
                            <textarea
                              rows={2}
                              required
                              value={item.description}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.whyChooseItems];
                                  next[idx] = {
                                    ...next[idx],
                                    description: e.target.value,
                                  };
                                  return { ...p, whyChooseItems: next };
                                })
                              }
                              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-1.5 text-xs text-charcoal outline-none focus:border-accent"
                            />
                          </div>
                        ))}
                      </div>
                    </Card>
                  </>
                ) : null}

                {activeTab === "services" ? (
                  <Card className="p-6">
                    <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                      Dedicated /services Page Header &amp; Bottom CTA
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="Page Eyebrow"
                        required
                        value={content.servicesPageEyebrow}
                        onChange={(e) =>
                          setContent((p) =>
                            p
                              ? { ...p, servicesPageEyebrow: e.target.value }
                              : p
                          )
                        }
                      />
                      <Input
                        label="Page Main Heading"
                        required
                        value={content.servicesPageTitle}
                        onChange={(e) =>
                          setContent((p) =>
                            p ? { ...p, servicesPageTitle: e.target.value } : p
                          )
                        }
                      />
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                          Services Page Intro Description
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={content.servicesPageDescription}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? {
                                    ...p,
                                    servicesPageDescription: e.target.value,
                                  }
                                : p
                            )
                          }
                          className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                        />
                      </div>
                      <Input
                        label="Bottom CTA Banner Heading"
                        required
                        value={content.servicesCtaTitle}
                        onChange={(e) =>
                          setContent((p) =>
                            p ? { ...p, servicesCtaTitle: e.target.value } : p
                          )
                        }
                      />
                      <Input
                        label="Bottom CTA Supporting Text"
                        required
                        value={content.servicesCtaDescription}
                        onChange={(e) =>
                          setContent((p) =>
                            p
                              ? { ...p, servicesCtaDescription: e.target.value }
                              : p
                          )
                        }
                      />
                    </div>
                  </Card>
                ) : null}

                {activeTab === "about" ? (
                  <Card className="p-6">
                    <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                      Dedicated /about Page Content &amp; Pillars
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="Eyebrow Label"
                        required
                        value={content.aboutEyebrow}
                        onChange={(e) =>
                          setContent((p) =>
                            p ? { ...p, aboutEyebrow: e.target.value } : p
                          )
                        }
                      />
                      <Input
                        label="Main Headline"
                        required
                        value={content.aboutTitle}
                        onChange={(e) =>
                          setContent((p) =>
                            p ? { ...p, aboutTitle: e.target.value } : p
                          )
                        }
                      />
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                          Company Story &amp; Mission Statement
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={content.aboutMissionBody}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, aboutMissionBody: e.target.value } : p
                            )
                          }
                          className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                          Company Vision Statement
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={content.aboutVisionBody}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, aboutVisionBody: e.target.value } : p
                            )
                          }
                          className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                        />
                      </div>
                      <Input
                        label="CTA Banner Heading"
                        required
                        value={content.aboutCtaTitle}
                        onChange={(e) =>
                          setContent((p) =>
                            p ? { ...p, aboutCtaTitle: e.target.value } : p
                          )
                        }
                      />
                      <Input
                        label="CTA Button Text"
                        required
                        value={content.aboutCtaButtonText}
                        onChange={(e) =>
                          setContent((p) =>
                            p
                              ? { ...p, aboutCtaButtonText: e.target.value }
                              : p
                          )
                        }
                      />
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                      {content.aboutPillars.map((pillar, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-3.5"
                        >
                          <Input
                            label={`Pillar #${idx + 1} Title`}
                            required
                            value={pillar.title}
                            onChange={(e) =>
                              setContent((p) => {
                                if (!p) return p;
                                const next = [...p.aboutPillars];
                                next[idx] = {
                                  ...next[idx],
                                  title: e.target.value,
                                };
                                return { ...p, aboutPillars: next };
                              })
                            }
                          />
                          <textarea
                            rows={3}
                            required
                            value={pillar.description}
                            onChange={(e) =>
                              setContent((p) => {
                                if (!p) return p;
                                const next = [...p.aboutPillars];
                                next[idx] = {
                                  ...next[idx],
                                  description: e.target.value,
                                };
                                return { ...p, aboutPillars: next };
                              })
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3 py-1.5 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>
                      ))}
                    </div>
                  </Card>
                ) : null}

                {activeTab === "support-track" ? (
                  <>
                    {/* Track Page Copy */}
                    <Card className="p-6">
                      <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                        Track Page (/track) Content &amp; Instructions
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Input
                          label="Page Eyebrow"
                          required
                          value={content.trackPageEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, trackPageEyebrow: e.target.value }
                                : p
                            )
                          }
                        />
                        <Input
                          label="Page Title"
                          required
                          value={content.trackPageTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p ? { ...p, trackPageTitle: e.target.value } : p
                            )
                          }
                        />
                        <Input
                          label="Input Placeholder"
                          required
                          value={content.trackInputPlaceholder}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? {
                                    ...p,
                                    trackInputPlaceholder: e.target.value,
                                  }
                                : p
                            )
                          }
                        />
                        <div className="sm:col-span-3">
                          <textarea
                            rows={2}
                            required
                            value={content.trackPageDescription}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? {
                                      ...p,
                                      trackPageDescription: e.target.value,
                                    }
                                  : p
                              )
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                        {content.trackInstructions.map((inst, idx) => (
                          <div
                            key={idx}
                            className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-3"
                          >
                            <Input
                              label={`Instruction ${inst.step} Title`}
                              required
                              value={inst.title}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.trackInstructions];
                                  next[idx] = {
                                    ...next[idx],
                                    title: e.target.value,
                                  };
                                  return { ...p, trackInstructions: next };
                                })
                              }
                            />
                            <textarea
                              rows={3}
                              required
                              value={inst.detail}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.trackInstructions];
                                  next[idx] = {
                                    ...next[idx],
                                    detail: e.target.value,
                                  };
                                  return { ...p, trackInstructions: next };
                                })
                              }
                              className="w-full rounded-xl border border-border-subtle bg-white px-2.5 py-1.5 text-xs text-charcoal outline-none focus:border-accent"
                            />
                          </div>
                        ))}
                      </div>
                    </Card>

                    {/* Track Now Page Copy */}
                    <Card className="p-6">
                      <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                        Track Now Page (/track-now) Content
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Input
                          label="Track Now Eyebrow"
                          required
                          value={content.trackNowPageEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, trackNowPageEyebrow: e.target.value }
                                : p
                            )
                          }
                        />
                        <Input
                          label="Track Now Title"
                          required
                          value={content.trackNowPageTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, trackNowPageTitle: e.target.value }
                                : p
                            )
                          }
                        />
                        <Input
                          label="Input Placeholder"
                          required
                          value={content.trackNowInputPlaceholder}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? {
                                    ...p,
                                    trackNowInputPlaceholder: e.target.value,
                                  }
                                : p
                            )
                          }
                        />
                        <div className="sm:col-span-3">
                          <textarea
                            rows={2}
                            required
                            value={content.trackNowPageDescription}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? {
                                      ...p,
                                      trackNowPageDescription: e.target.value,
                                    }
                                  : p
                              )
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>
                      </div>
                    </Card>

                    {/* Support & Contact Copy */}
                    <Card className="p-6">
                      <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-charcoal">
                        Support (/support) &amp; Contact (/contact) Page Headers
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input
                          label="Support Eyebrow"
                          required
                          value={content.supportPageEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, supportPageEyebrow: e.target.value }
                                : p
                            )
                          }
                        />
                        <Input
                          label="Support Heading"
                          required
                          value={content.supportPageTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, supportPageTitle: e.target.value }
                                : p
                            )
                          }
                        />
                        <div className="sm:col-span-2">
                          <textarea
                            rows={2}
                            required
                            value={content.supportPageDescription}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? {
                                      ...p,
                                      supportPageDescription: e.target.value,
                                    }
                                  : p
                              )
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>

                        <Input
                          label="Contact Page Eyebrow"
                          required
                          value={content.contactPageEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, contactPageEyebrow: e.target.value }
                                : p
                            )
                          }
                        />
                        <Input
                          label="Contact Page Heading"
                          required
                          value={content.contactPageTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, contactPageTitle: e.target.value }
                                : p
                            )
                          }
                        />
                        <div className="sm:col-span-2">
                          <textarea
                            rows={2}
                            required
                            value={content.contactPageDescription}
                            onChange={(e) =>
                              setContent((p) =>
                                p
                                  ? {
                                      ...p,
                                      contactPageDescription: e.target.value,
                                    }
                                  : p
                              )
                            }
                            className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                          />
                        </div>
                        <Input
                          label="Contact Section Eyebrow"
                          required
                          value={content.contactSectionEyebrow}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? {
                                    ...p,
                                    contactSectionEyebrow: e.target.value,
                                  }
                                : p
                            )
                          }
                        />
                        <Input
                          label="Contact Section Heading"
                          required
                          value={content.contactSectionTitle}
                          onChange={(e) =>
                            setContent((p) =>
                              p
                                ? { ...p, contactSectionTitle: e.target.value }
                                : p
                            )
                          }
                        />
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {content.supportStatusGuide.map((item, idx) => (
                          <div
                            key={idx}
                            className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-3"
                          >
                            <Input
                              label={`Status Guide #${idx + 1} Label`}
                              required
                              value={item.label}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.supportStatusGuide];
                                  next[idx] = {
                                    ...next[idx],
                                    label: e.target.value,
                                  };
                                  return { ...p, supportStatusGuide: next };
                                })
                              }
                            />
                            <Input
                              label="Explanation"
                              required
                              value={item.detail}
                              onChange={(e) =>
                                setContent((p) => {
                                  if (!p) return p;
                                  const next = [...p.supportStatusGuide];
                                  next[idx] = {
                                    ...next[idx],
                                    detail: e.target.value,
                                  };
                                  return { ...p, supportStatusGuide: next };
                                })
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </Card>
                  </>
                ) : null}

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={isSaving}
                  >
                    <Save className="h-4 w-4" />
                    {isSaving
                      ? "Publishing Changes..."
                      : "Save & Publish Page Content"}
                  </Button>
                </div>
              </form>
            ) : null}

            {/* Services Modules CRUD Panel */}
            {activeTab === "services" ? (
              <ServicesManager services={services} onChanged={setServices} />
            ) : null}

            {/* FAQs CRUD Panel */}
            {activeTab === "faqs" ? (
              <FaqsManager faqs={faqs} onChanged={setFaqs} />
            ) : null}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
