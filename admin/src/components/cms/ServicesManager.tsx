"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Plus,
  Save,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  createAdminCourierService,
  deleteAdminCourierService,
  updateAdminCourierService,
} from "@/lib/api/cms";
import type { CourierServiceDto, ServiceIconName } from "@/types/cms";

const ICON_OPTIONS: Array<{ value: ServiceIconName; label: string }> = [
  { value: "truck", label: "Truck (Courier / Linehaul)" },
  { value: "zap", label: "Zap (Express / Fast)" },
  { value: "building", label: "Building (Business Logistics)" },
  { value: "package", label: "Package (Parcel Transport)" },
  { value: "clock", label: "Clock (Scheduled / Same-Day)" },
  { value: "shield-check", label: "Shield (Secure / Custody)" },
  { value: "globe", label: "Globe (National Network)" },
  { value: "navigation", label: "Navigation (Final-Mile)" },
];

export interface ServicesManagerProps {
  services: CourierServiceDto[];
  onChanged: (next: CourierServiceDto[]) => void;
}

interface ServiceFormState {
  id: string | null;
  title: string;
  badge: string;
  shortDescription: string;
  fullDescription: string;
  highlightsText: string;
  estimatedTransit: string;
  icon: ServiceIconName;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FORM: ServiceFormState = {
  id: null,
  title: "",
  badge: "",
  shortDescription: "",
  fullDescription: "",
  highlightsText: "",
  estimatedTransit: "",
  icon: "truck",
  sortOrder: 0,
  isActive: true,
};

export function ServicesManager({ services, onChanged }: ServicesManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setError(null);
    setFeedback(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: services.length + 1,
    });
    setFormOpen(true);
  };

  const openEdit = (svc: CourierServiceDto) => {
    setError(null);
    setFeedback(null);
    setForm({
      id: svc.id,
      title: svc.title,
      badge: svc.badge,
      shortDescription: svc.shortDescription,
      fullDescription: svc.fullDescription,
      highlightsText: svc.highlights.join("\n"),
      estimatedTransit: svc.estimatedTransit ?? "",
      icon: svc.icon,
      sortOrder: svc.sortOrder,
      isActive: svc.isActive,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setError(null);
    setFeedback(null);

    const highlights = form.highlightsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (highlights.length === 0) {
      setError("Please provide at least one highlight line.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        badge: form.badge.trim(),
        shortDescription: form.shortDescription.trim(),
        fullDescription: form.fullDescription.trim(),
        highlights,
        estimatedTransit: form.estimatedTransit.trim() || null,
        icon: form.icon,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };

      if (form.id) {
        const res = await updateAdminCourierService(form.id, payload);
        onChanged(
          services
            .map((s) => (s.id === res.service.id ? res.service : s))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback(res.message);
      } else {
        const res = await createAdminCourierService(payload);
        onChanged(
          [...services, res.service].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback(res.message);
      }
      setFormOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save courier service."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (svc: CourierServiceDto) => {
    setBusyId(svc.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await updateAdminCourierService(svc.id, {
        isActive: !svc.isActive,
      });
      onChanged(
        services.map((s) => (s.id === res.service.id ? res.service : s))
      );
      setFeedback(
        `${res.service.title} is now ${
          res.service.isActive ? "visible" : "hidden"
        } on the Customer website.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update service status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (svc: CourierServiceDto) => {
    setBusyId(svc.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await deleteAdminCourierService(svc.id);
      onChanged(services.filter((s) => s.id !== res.id));
      setFeedback(`Removed "${svc.title}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete service."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-charcoal">
              Courier Service Modules ({services.length})
            </h2>
            <p className="text-xs text-zinc-500">
              Manage all services displayed on the Homepage and dedicated Services page.
            </p>
          </div>
        </div>

        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          Add Service Module
        </Button>
      </div>

      {error ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {feedback ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {formOpen ? (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mt-5 space-y-4 rounded-2xl border border-orange-200 bg-accent-soft/30 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-charcoal">
              {form.id ? `Edit Service: ${form.title}` : "Create New Service Module"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-zinc-500 hover:bg-white hover:text-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Service Title *"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
            <Input
              label="Category Badge *"
              required
              value={form.badge}
              placeholder="e.g. Priority Transit"
              onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
            />
            <Input
              label="Estimated Transit (Optional)"
              value={form.estimatedTransit}
              placeholder="e.g. 24–48 Hours"
              onChange={(e) =>
                setForm((p) => ({ ...p, estimatedTransit: e.target.value }))
              }
            />

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Icon Style
              </label>
              <select
                value={form.icon}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    icon: e.target.value as ServiceIconName,
                  }))
                }
                className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3 text-xs text-charcoal outline-none focus:border-accent"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Display Order"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  sortOrder: Number(e.target.value) || 0,
                }))
              }
            />

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-charcoal">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isActive: e.target.checked }))
                  }
                  className="h-4 w-4 rounded accent-accent"
                />
                Active (visible on Customer website)
              </label>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Short Summary * (shown on Homepage cards)
              </label>
              <textarea
                rows={2}
                required
                value={form.shortDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, shortDescription: e.target.value }))
                }
                className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Full Detailed Description * (shown on Services page)
              </label>
              <textarea
                rows={3}
                required
                value={form.fullDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, fullDescription: e.target.value }))
                }
                className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Service Highlights * (one bullet per line)
              </label>
              <textarea
                rows={3}
                required
                value={form.highlightsText}
                placeholder={"Doorstep pickup & delivery\nHub-by-hub checkpoints"}
                onChange={(e) =>
                  setForm((p) => ({ ...p, highlightsText: e.target.value }))
                }
                className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 font-mono text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFormOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
              <Save className="h-3.5 w-3.5" />
              {isSaving ? "Saving..." : form.id ? "Save Changes" : "Create Service"}
            </Button>
          </div>
        </form>
      ) : null}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {services.map((svc) => (
          <div
            key={svc.id}
            className={`flex flex-col justify-between rounded-2xl border p-4 ${
              svc.isActive
                ? "border-border-subtle bg-canvas/50"
                : "border-dashed border-zinc-300 bg-zinc-50/70 opacity-75"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-500 border border-border-subtle">
                    #{svc.sortOrder}
                  </span>
                  <h3 className="text-sm font-bold text-charcoal">{svc.title}</h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    svc.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-zinc-200 text-zinc-600"
                  }`}
                >
                  {svc.isActive ? "Active" : "Hidden"}
                </span>
              </div>

              <p className="mt-1 text-[11px] font-semibold text-accent">
                {svc.badge}
                {svc.estimatedTransit ? ` · ${svc.estimatedTransit}` : ""}
              </p>
              <p className="mt-2 text-xs text-zinc-600">{svc.shortDescription}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border-subtle pt-3">
              <Button
                variant="outline"
                size="sm"
                disabled={busyId === svc.id}
                onClick={() => void handleToggleActive(svc)}
              >
                {svc.isActive ? "Hide" : "Publish"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={busyId === svc.id}
                onClick={() => openEdit(svc)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={busyId === svc.id}
                onClick={() => void handleDelete(svc)}
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
