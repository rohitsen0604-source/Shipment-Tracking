"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  HelpCircle,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  createAdminWebsiteFaq,
  deleteAdminWebsiteFaq,
  updateAdminWebsiteFaq,
} from "@/lib/api/cms";
import type { FaqCategory, WebsiteFaqDto } from "@/types/cms";

const CATEGORIES: Array<{ value: FaqCategory; label: string }> = [
  { value: "tracking", label: "Tracking Page (/track)" },
  { value: "support", label: "Support Center (/support)" },
  { value: "services", label: "Services (/services)" },
  { value: "general", label: "General Help" },
];

export interface FaqsManagerProps {
  faqs: WebsiteFaqDto[];
  onChanged: (next: WebsiteFaqDto[]) => void;
}

interface FaqFormState {
  id: string | null;
  category: FaqCategory;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FAQ: FaqFormState = {
  id: null,
  category: "support",
  question: "",
  answer: "",
  sortOrder: 0,
  isActive: true,
};

export function FaqsManager({ faqs, onChanged }: FaqsManagerProps) {
  const [filterCategory, setFilterCategory] = useState<FaqCategory | "all">(
    "all"
  );
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FaqFormState>(EMPTY_FAQ);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleFaqs =
    filterCategory === "all"
      ? faqs
      : faqs.filter((f) => f.category === filterCategory);

  const openCreate = () => {
    setError(null);
    setFeedback(null);
    setForm({
      ...EMPTY_FAQ,
      category: filterCategory === "all" ? "support" : filterCategory,
      sortOrder: faqs.length + 1,
    });
    setFormOpen(true);
  };

  const openEdit = (faq: WebsiteFaqDto) => {
    setError(null);
    setFeedback(null);
    setForm({
      id: faq.id,
      category: faq.category,
      question: faq.question,
      answer: faq.answer,
      sortOrder: faq.sortOrder,
      isActive: faq.isActive,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setError(null);
    setFeedback(null);
    setIsSaving(true);

    try {
      const payload = {
        category: form.category,
        question: form.question.trim(),
        answer: form.answer.trim(),
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };

      if (form.id) {
        const res = await updateAdminWebsiteFaq(form.id, payload);
        onChanged(
          faqs
            .map((f) => (f.id === res.faq.id ? res.faq : f))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback(res.message);
      } else {
        const res = await createAdminWebsiteFaq(payload);
        onChanged(
          [...faqs, res.faq].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback(res.message);
      }
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save FAQ item.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (faq: WebsiteFaqDto) => {
    setBusyId(faq.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await updateAdminWebsiteFaq(faq.id, {
        isActive: !faq.isActive,
      });
      onChanged(faqs.map((f) => (f.id === res.faq.id ? res.faq : f)));
      setFeedback(
        `FAQ ${res.faq.isActive ? "published" : "hidden"} on website.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update FAQ state."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (faq: WebsiteFaqDto) => {
    setBusyId(faq.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await deleteAdminWebsiteFaq(faq.id);
      onChanged(faqs.filter((f) => f.id !== res.id));
      setFeedback("FAQ item removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete FAQ.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <HelpCircle className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-charcoal">
              Website FAQ Manager ({faqs.length})
            </h2>
            <p className="text-xs text-zinc-500">
              Manage questions displayed on Track, Support, and Services pages.
            </p>
          </div>
        </div>

        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          Add FAQ
        </Button>
      </div>

      {/* Category Filter */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilterCategory("all")}
          className={`min-h-[34px] cursor-pointer rounded-xl px-3 text-xs font-semibold transition-colors ${
            filterCategory === "all"
              ? "bg-charcoal text-white"
              : "border border-border-subtle bg-white text-zinc-600 hover:text-charcoal"
          }`}
        >
          All ({faqs.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            type="button"
            onClick={() => setFilterCategory(cat.value)}
            className={`min-h-[34px] cursor-pointer rounded-xl px-3 text-xs font-semibold transition-colors ${
              filterCategory === cat.value
                ? "bg-charcoal text-white"
                : "border border-border-subtle bg-white text-zinc-600 hover:text-charcoal"
            }`}
          >
            {cat.value.toUpperCase()} (
            {faqs.filter((f) => f.category === cat.value).length})
          </button>
        ))}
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
          className="mt-5 space-y-4 rounded-2xl border border-[#00A0E3]/25 bg-accent-soft/30 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-charcoal">
              {form.id ? "Edit FAQ Item" : "Create New FAQ"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-zinc-500 hover:bg-white hover:text-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    category: e.target.value as FaqCategory,
                  }))
                }
                className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3 text-xs text-charcoal outline-none focus:border-accent"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Sort Order"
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
                Visible on website
              </label>
            </div>

            <div className="sm:col-span-3">
              <Input
                label="Question *"
                required
                value={form.question}
                onChange={(e) =>
                  setForm((p) => ({ ...p, question: e.target.value }))
                }
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Answer *
              </label>
              <textarea
                rows={3}
                required
                value={form.answer}
                onChange={(e) =>
                  setForm((p) => ({ ...p, answer: e.target.value }))
                }
                className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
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
              {isSaving ? "Saving..." : form.id ? "Save FAQ" : "Add FAQ"}
            </Button>
          </div>
        </form>
      ) : null}

      <div className="mt-5 space-y-3">
        {visibleFaqs.map((faq) => (
          <div
            key={faq.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-canvas/50 p-4 sm:flex-row sm:items-start"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent border border-[#00A0E3]/25">
                  {faq.category}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    faq.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-zinc-200 text-zinc-600"
                  }`}
                >
                  {faq.isActive ? "Visible" : "Hidden"}
                </span>
              </div>
              <p className="text-sm font-bold text-charcoal">{faq.question}</p>
              <p className="text-xs leading-relaxed text-zinc-600">
                {faq.answer}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={busyId === faq.id}
                onClick={() => void handleToggleActive(faq)}
              >
                {faq.isActive ? "Hide" : "Show"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={busyId === faq.id}
                onClick={() => openEdit(faq)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={busyId === faq.id}
                onClick={() => void handleDelete(faq)}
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
