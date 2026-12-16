"use client";

import { use, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  History,
  Lock,
  MapPin,
  Package,
  Printer,
  RefreshCw,
  Save,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { QuickStatusUpdateModal } from "@/components/shipments/QuickStatusUpdateModal";
import { ShipmentTimeline } from "@/components/shipments/ShipmentTimeline";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { adminEnv } from "@/config/env";
import { ApiClientError } from "@/lib/api/client";
import { downloadShipmentReceiptPdf } from "@/lib/api/receipts";
import {
  archiveShipment,
  fetchShipmentById,
  updateShipment,
} from "@/lib/api/shipments";
import { triggerBlobDownload } from "@/lib/download";
import type { AdminShipmentDetail } from "@/types/shipment";

function formatDate(raw?: string | null): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toDateInputValue(raw?: string | null): string {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export default function ShipmentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [shipment, setShipment] = useState<AdminShipmentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [isEditing, setIsEditing] = useState(
    searchParams.get("edit") === "true"
  );
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [quickUpdateOpen, setQuickUpdateOpen] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const [editForm, setEditForm] = useState({
    senderName: "",
    senderPhone: "",
    receiverName: "",
    receiverPhone: "",
    origin: "",
    destination: "",
    shipmentType: "",
    parcelDescription: "",
    expectedDeliveryDate: "",
    specialInstructions: "",
    internalNotes: "",
  });

  const syncEditForm = (data: AdminShipmentDetail) => {
    setEditForm({
      senderName: data.senderName ?? "",
      senderPhone: data.senderPhone ?? "",
      receiverName: data.receiverName ?? "",
      receiverPhone: data.receiverPhone ?? "",
      origin: data.origin ?? "",
      destination: data.destination ?? "",
      shipmentType: data.shipmentType ?? "",
      parcelDescription: data.parcelDescription ?? "",
      expectedDeliveryDate: toDateInputValue(data.expectedDeliveryDate),
      specialInstructions: data.specialInstructions ?? "",
      internalNotes: data.internalNotes ?? "",
    });
  };

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchShipmentById(id);
      setShipment(data);
      syncEditForm(data);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        err instanceof Error ? err.message : "Unable to load shipment details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleCopyTracking = async () => {
    if (!shipment) return;
    try {
      await navigator.clipboard.writeText(shipment.trackingNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!shipment || isSavingEdit) return;

    if (
      editForm.origin.trim().toLowerCase() ===
      editForm.destination.trim().toLowerCase()
    ) {
      setEditError("Origin and destination cannot be identical.");
      return;
    }

    setEditError(null);
    setIsSavingEdit(true);

    try {
      const updated = await updateShipment(shipment.id, {
        senderName: editForm.senderName.trim(),
        senderPhone: editForm.senderPhone.trim() || undefined,
        receiverName: editForm.receiverName.trim(),
        receiverPhone: editForm.receiverPhone.trim() || undefined,
        origin: editForm.origin.trim(),
        destination: editForm.destination.trim(),
        shipmentType: editForm.shipmentType.trim(),
        parcelDescription: editForm.parcelDescription.trim(),
        expectedDeliveryDate:
          editForm.expectedDeliveryDate.trim() || undefined,
        specialInstructions: editForm.specialInstructions.trim() || undefined,
        internalNotes: editForm.internalNotes.trim() || undefined,
      });

      setShipment(updated);
      syncEditForm(updated);
      setIsEditing(false);
      setFeedback("Shipment details updated in PostgreSQL.");
      window.setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Failed to update shipment."
      );
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleArchive = async () => {
    if (!shipment || isArchiving) return;
    setIsArchiving(true);
    try {
      await archiveShipment(shipment.id);
      router.replace("/shipments");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to archive shipment."
      );
      setConfirmArchiveOpen(false);
    } finally {
      setIsArchiving(false);
    }
  };

  return (
    <>
      <QuickStatusUpdateModal
        shipment={quickUpdateOpen ? shipment : null}
        onClose={() => setQuickUpdateOpen(false)}
        onSuccess={(result) => {
          setQuickUpdateOpen(false);
          setShipment(result.shipment);
          syncEditForm(result.shipment);
          setFeedback("Shipment status updated successfully.");
          window.setTimeout(() => setFeedback(null), 5000);
        }}
      />

      <AdminLayout
        pageTitle="Shipment Details"
        breadcrumb={["Admin", "Shipments", shipment?.trackingNumber ?? id]}
      >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/shipments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Shipments
          </Link>

          {shipment ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/shipments/${encodeURIComponent(
                  shipment.id
                )}/update-status`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Update Status
              </Link>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuickUpdateOpen(true)}
                disabled={shipment.isArchived}
              >
                Quick Update
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing((prev) => !prev)}
                disabled={shipment.isArchived}
              >
                <Edit3 className="h-3.5 w-3.5" />
                {isEditing ? "Cancel Edit" : "Edit Shipment"}
              </Button>

              <a
                href="#tracking-history"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 text-xs font-medium text-charcoal transition-colors hover:bg-surface-muted"
              >
                <History className="h-3.5 w-3.5 text-accent" />
                View Tracking History
              </a>

              <Link
                href={`/shipments/${encodeURIComponent(shipment.id)}/receipt`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 text-xs font-medium text-charcoal transition-colors hover:border-accent hover:text-accent"
              >
                <Printer className="h-3.5 w-3.5 text-accent" />
                AWB Receipt
              </Link>

              <Button
                variant="outline"
                size="sm"
                disabled={isDownloadingPdf}
                onClick={() => {
                  setIsDownloadingPdf(true);
                  void downloadShipmentReceiptPdf(shipment.id, "a4")
                    .then(({ blob, filename }) =>
                      triggerBlobDownload(blob, filename)
                    )
                    .catch((err) =>
                      setError(
                        err instanceof Error
                          ? err.message
                          : "Unable to download PDF receipt."
                      )
                    )
                    .finally(() => setIsDownloadingPdf(false));
                }}
              >
                <Download className="h-3.5 w-3.5" />
                {isDownloadingPdf ? "Generating..." : "Download PDF"}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Print Details
              </Button>

              {!shipment.isArchived ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmArchiveOpen(true)}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archive
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        {feedback ? (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>{feedback}</span>
          </div>
        ) : null}

        {isLoading ? (
          <Card className="p-10 text-center text-xs text-zinc-500">
            Loading consignment details from PostgreSQL...
          </Card>
        ) : error ? (
          <Card className="border-red-200 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-red-700">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadDetail()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </Card>
        ) : shipment ? (
          <>
            {/* Top Summary Banner */}
            <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xl font-bold text-charcoal">
                    {shipment.trackingNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyTracking()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-subtle bg-canvas px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-charcoal print:hidden"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                  <StatusBadge status={shipment.currentStatus} />
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-accent" />
                    <strong className="text-charcoal">{shipment.origin}</strong>{" "}
                    →{" "}
                    <strong className="text-charcoal">
                      {shipment.destination}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Booked: {formatDate(shipment.bookingDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Expected: {formatDate(shipment.expectedDeliveryDate)}
                  </span>
                </div>
              </div>

              <a
                href={`${adminEnv.customerBaseUrl}/track/${encodeURIComponent(
                  shipment.trackingNumber
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-charcoal px-4 text-xs font-semibold text-white transition-colors hover:bg-charcoal-soft print:hidden"
              >
                Customer Tracking View
                <ExternalLink className="h-3.5 w-3.5 text-accent" />
              </a>
            </Card>

            {/* Inline Edit Panel */}
            {isEditing ? (
              <Card className="border-orange-200 bg-accent-soft/25 print:hidden">
                <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
                  <h3 className="text-sm font-bold text-charcoal">
                    Edit Permitted Shipment Details
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="rounded-lg p-1 text-zinc-500 hover:bg-white hover:text-charcoal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {editError ? (
                  <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                    {editError}
                  </p>
                ) : null}

                <form
                  onSubmit={(e) => void handleSaveEdit(e)}
                  className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                  <Input
                    id="edit-senderName"
                    label="Sender Name"
                    value={editForm.senderName}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, senderName: e.target.value }))
                    }
                  />
                  <Input
                    id="edit-senderPhone"
                    label="Sender Phone"
                    value={editForm.senderPhone}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        senderPhone: e.target.value,
                      }))
                    }
                  />
                  <Input
                    id="edit-receiverName"
                    label="Receiver Name"
                    value={editForm.receiverName}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        receiverName: e.target.value,
                      }))
                    }
                  />
                  <Input
                    id="edit-receiverPhone"
                    label="Receiver Phone"
                    value={editForm.receiverPhone}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        receiverPhone: e.target.value,
                      }))
                    }
                  />
                  <Input
                    id="edit-origin"
                    label="Origin"
                    value={editForm.origin}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, origin: e.target.value }))
                    }
                  />
                  <Input
                    id="edit-destination"
                    label="Destination"
                    value={editForm.destination}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        destination: e.target.value,
                      }))
                    }
                  />
                  <Input
                    id="edit-shipmentType"
                    label="Shipment Type"
                    value={editForm.shipmentType}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        shipmentType: e.target.value,
                      }))
                    }
                  />
                  <Input
                    id="edit-parcelDescription"
                    label="Parcel Description"
                    value={editForm.parcelDescription}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        parcelDescription: e.target.value,
                      }))
                    }
                  />
                  <Input
                    id="edit-expectedDelivery"
                    type="date"
                    label="Expected Delivery Date"
                    value={editForm.expectedDeliveryDate}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        expectedDeliveryDate: e.target.value,
                      }))
                    }
                  />
                  <div className="sm:col-span-2 lg:col-span-3 grid gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
                        Special Instructions
                      </label>
                      <textarea
                        rows={2}
                        value={editForm.specialInstructions}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            specialInstructions: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-border-subtle bg-white p-3 text-sm text-charcoal focus:border-accent focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
                        Internal Admin Notes
                      </label>
                      <textarea
                        rows={2}
                        value={editForm.internalNotes}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            internalNotes: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-border-subtle bg-white p-3 text-sm text-charcoal focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isSavingEdit}
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isSavingEdit ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              </Card>
            ) : null}

            {/* Sender & Receiver Details */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="space-y-3">
                <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
                  <User className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-bold text-charcoal">
                    Sender Details
                  </h3>
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Name</dt>
                    <dd className="font-semibold text-charcoal">
                      {shipment.senderName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Phone</dt>
                    <dd className="font-mono text-charcoal">
                      {shipment.senderPhone ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Email</dt>
                    <dd className="text-charcoal">
                      {shipment.senderEmail ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Address</dt>
                    <dd className="text-right text-charcoal">
                      {[
                        shipment.senderAddress,
                        shipment.senderCity,
                        shipment.senderState,
                        shipment.senderPincode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card className="space-y-3">
                <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
                  <UserCheck className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-bold text-charcoal">
                    Receiver Details
                  </h3>
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Name</dt>
                    <dd className="font-semibold text-charcoal">
                      {shipment.receiverName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Phone</dt>
                    <dd className="font-mono text-charcoal">
                      {shipment.receiverPhone ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Email</dt>
                    <dd className="text-charcoal">
                      {shipment.receiverEmail ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Address</dt>
                    <dd className="text-right text-charcoal">
                      {[
                        shipment.receiverAddress,
                        shipment.receiverCity,
                        shipment.receiverState,
                        shipment.receiverPincode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </dd>
                  </div>
                </dl>
              </Card>
            </div>

            {/* Shipment Information & Admin-Only Notes */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="space-y-3">
                <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
                  <Package className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-bold text-charcoal">
                    Shipment Information
                  </h3>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-zinc-400">Type</dt>
                    <dd className="mt-0.5 font-semibold text-charcoal">
                      {shipment.shipmentType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-400">Packages</dt>
                    <dd className="mt-0.5 font-semibold text-charcoal">
                      {shipment.packageCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-400">Weight</dt>
                    <dd className="mt-0.5 font-semibold text-charcoal">
                      {shipment.weight ? `${shipment.weight} kg` : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-400">Dimensions</dt>
                    <dd className="mt-0.5 font-semibold text-charcoal">
                      {shipment.dimensions ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-400">Declared Value</dt>
                    <dd className="mt-0.5 font-semibold text-charcoal">
                      {shipment.declaredValue !== null &&
                      shipment.declaredValue !== undefined
                        ? `₹${shipment.declaredValue.toLocaleString()}`
                        : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-400">Description</dt>
                    <dd className="mt-0.5 font-semibold text-charcoal">
                      {shipment.parcelDescription ?? "—"}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card className="space-y-4">
                <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-accent" />
                    <h3 className="text-sm font-bold text-charcoal">
                      Instructions &amp; Internal Notes
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    <Lock className="h-3 w-3 text-accent" />
                    Admin Only
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <p className="font-semibold text-zinc-500">
                      Special Instructions
                    </p>
                    <p className="mt-1 rounded-xl border border-border-subtle bg-canvas p-3 text-charcoal">
                      {shipment.specialInstructions || "None provided."}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-500">
                      Internal Admin Notes
                    </p>
                    <p className="mt-1 rounded-xl border border-border-subtle bg-canvas p-3 text-charcoal">
                      {shipment.internalNotes || "No internal notes."}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Complete Tracking History */}
            <Card id="tracking-history" className="space-y-5">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-bold text-charcoal">
                    Complete Tracking History
                  </h3>
                </div>
                <span className="text-xs text-zinc-500">
                  {shipment.trackingHistory.length} recorded updates
                </span>
              </div>

              <ShipmentTimeline events={shipment.trackingHistory} />
            </Card>
          </>
        ) : null}

        {/* Archive Confirmation Modal */}
        {confirmArchiveOpen && shipment ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 px-4 backdrop-blur-xs">
            <Card className="w-full max-w-md space-y-4 p-6">
              <h3 className="text-base font-bold text-charcoal">
                Archive Shipment {shipment.trackingNumber}?
              </h3>
              <p className="text-xs leading-relaxed text-zinc-600">
                Archiving removes this shipment from active dispatch lists and
                public customer tracking while preserving the audit record in
                PostgreSQL.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmArchiveOpen(false)}
                  disabled={isArchiving}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleArchive()}
                  disabled={isArchiving}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isArchiving ? "Archiving..." : "Confirm Archive"}
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </AdminLayout>
    </>
  );
}
