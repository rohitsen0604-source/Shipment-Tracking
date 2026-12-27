"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ApiClientError } from "@/lib/api/client";
import {
  deleteEnquiry,
  fetchEnquiries,
  updateEnquiry,
} from "@/lib/api/enquiries";
import type {
  CustomerEnquiryDto,
  EnquiriesListResponse,
  EnquiryStatus,
} from "@/types/enquiry";

const STATUS_BADGE: Record<
  EnquiryStatus,
  { label: string; classes: string }
> = {
  NEW: {
    label: "New",
    classes: "bg-orange-50 text-orange-700 border-orange-200",
  },
  IN_REVIEW: {
    label: "In Review",
    classes: "bg-amber-50 text-amber-700 border-amber-200",
  },
  RESOLVED: {
    label: "Resolved",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export default function AdminEnquiriesPage() {
  const router = useRouter();

  const [data, setData] = useState<EnquiriesListResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<"ALL" | EnquiryStatus>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<CustomerEnquiryDto | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>("NEW");
  const [editNote, setEditNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchEnquiries({
        page,
        limit: 12,
        status: statusFilter,
        search: debouncedSearch,
      });
      setData(res);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        err instanceof Error ? err.message : "Failed to load enquiries."
      );
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, page, router, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openEnquiry = (item: CustomerEnquiryDto) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNote(item.adminNote ?? "");
  };

  const handleSave = async () => {
    if (!selected) return;
    setIsSaving(true);
    setError(null);
    try {
      const res = await updateEnquiry(selected.id, {
        status: editStatus,
        adminNote: editNote.trim() || null,
      });
      setSelected(res.enquiry);
      setFeedback(`Updated enquiry ${res.enquiry.referenceCode}.`);
      await loadData();
      window.setTimeout(() => setFeedback(null), 3500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update enquiry."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: CustomerEnquiryDto) => {
    if (
      !window.confirm(
        `Delete enquiry ${item.referenceCode} from ${item.name}?`
      )
    ) {
      return;
    }
    try {
      await deleteEnquiry(item.id);
      if (selected?.id === item.id) {
        setSelected(null);
      }
      setFeedback(`Deleted enquiry ${item.referenceCode}.`);
      await loadData();
      window.setTimeout(() => setFeedback(null), 3500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete enquiry."
      );
    }
  };

  return (
    <AdminLayout
      pageTitle="Customer Enquiries"
      breadcrumb={["Dashboard", "Enquiries"]}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-zinc-500">
            Review and respond to enquiries submitted from the Contact and Support pages.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadData()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
        {feedback ? (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        ) : null}

        {/* Status Summary Tabs */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              { key: "ALL", label: "All Enquiries", count: data?.counts.all ?? 0 },
              { key: "NEW", label: "New", count: data?.counts.new ?? 0 },
              {
                key: "IN_REVIEW",
                label: "In Review",
                count: data?.counts.inReview ?? 0,
              },
              {
                key: "RESOLVED",
                label: "Resolved",
                count: data?.counts.resolved ?? 0,
              },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? "border-accent bg-accent-soft/60"
                    : "border-border-subtle bg-white hover:bg-surface-muted/60"
                }`}
              >
                <p className="text-xs font-medium text-zinc-500">{tab.label}</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-charcoal">
                  {tab.count}
                </p>
              </button>
            );
          })}
        </div>

        {/* Search & Table */}
        <Card className="p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search by reference, name, email, or tracking ID..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-10 w-full rounded-xl border border-border-subtle bg-white pl-9 pr-3 text-xs text-charcoal outline-none focus:border-accent"
              />
            </div>
            <p className="text-xs text-zinc-500">
              Showing {data?.items.length ?? 0} of {data?.pagination.total ?? 0}{" "}
              enquiries
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-surface-muted"
                />
              ))}
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 py-14 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-zinc-300" />
              <p className="mt-3 text-sm font-semibold text-charcoal">
                No customer enquiries found
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Submissions from the Contact and Support pages will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-border-subtle text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="pb-3 pr-4">Reference</th>
                    <th className="pb-3 pr-4">Customer</th>
                    <th className="pb-3 pr-4">Subject</th>
                    <th className="pb-3 pr-4">Tracking ID</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Received</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {data.items.map((item) => {
                    const badge = STATUS_BADGE[item.status];
                    return (
                      <tr key={item.id} className="hover:bg-surface-muted/40">
                        <td className="py-3.5 pr-4 font-mono font-semibold text-charcoal">
                          {item.referenceCode}
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-charcoal">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {item.email}
                          </p>
                        </td>
                        <td className="max-w-[240px] truncate py-3.5 pr-4 font-medium text-charcoal">
                          {item.subject}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-zinc-600">
                          {item.trackingNumber || "—"}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-zinc-500">
                          {new Date(item.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEnquiry(item)}
                            >
                              View
                            </Button>
                            <button
                              type="button"
                              onClick={() => void handleDelete(item)}
                              aria-label="Delete enquiry"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border-subtle text-zinc-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {data && data.pagination.totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-4">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs font-medium text-zinc-600">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                }
              >
                Next
              </Button>
            </div>
          ) : null}
        </Card>
      </div>

      {/* Enquiry Detail Modal */}
      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs"
        >
          <Card className="w-full max-w-xl p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-accent">
                  {selected.referenceCode}
                </p>
                <h2 className="mt-1 text-lg font-bold text-charcoal">
                  {selected.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-surface-muted hover:text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-3 rounded-2xl bg-canvas p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-zinc-400">From</p>
                  <p className="mt-0.5 font-semibold text-charcoal">
                    {selected.name}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400">Email</p>
                  <p className="mt-0.5 flex items-center gap-1 font-medium text-charcoal">
                    <Mail className="h-3.5 w-3.5 text-accent" />
                    {selected.email}
                  </p>
                </div>
                {selected.phone ? (
                  <div>
                    <p className="text-zinc-400">Phone</p>
                    <p className="mt-0.5 flex items-center gap-1 font-medium text-charcoal">
                      <Phone className="h-3.5 w-3.5 text-accent" />
                      {selected.phone}
                    </p>
                  </div>
                ) : null}
                <div>
                  <p className="text-zinc-400">Tracking Number / Source</p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono font-semibold text-charcoal">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" />
                    {selected.trackingNumber || "N/A"} · {selected.source}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-charcoal">
                  Customer Message
                </p>
                <div className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-border-subtle bg-white p-3.5 text-xs leading-relaxed text-zinc-700">
                  {selected.message}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                    Enquiry Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as EnquiryStatus)
                    }
                    className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3 text-xs font-medium text-charcoal outline-none focus:border-accent"
                  >
                    <option value="NEW">New</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                    Internal Admin Note
                  </label>
                  <input
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Optional follow-up note..."
                    className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3 text-xs text-charcoal outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
                <Button variant="outline" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button disabled={isSaving} onClick={() => void handleSave()}>
                  {isSaving ? "Saving..." : "Save Update"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </AdminLayout>
  );
}
