"use client";

import { use, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Lock,
  MapPin,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import {
  StatusUpdateConfirmationModal,
  StatusUpdateSuccessModal,
} from "@/components/shipments/StatusUpdateModals";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ApiClientError } from "@/lib/api/client";
import {
  fetchShipmentById,
  updateShipmentStatus,
} from "@/lib/api/shipments";
import {
  ALL_SHIPMENT_STATUSES,
  ALLOWED_TRANSITIONS,
  SHIPMENT_STATUS_LABELS,
  STATUS_DESCRIPTION_SUGGESTIONS,
  TERMINAL_STATUSES,
  type AdminShipmentDetail,
  type AdminTrackingHistoryEntry,
  type ShipmentStatus,
} from "@/types/shipment";

function formatIstDateTime(raw?: string | null): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function formatDate(raw?: string | null): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateInputValue(raw?: string | null): string {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export default function DedicatedUpdateStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [shipment, setShipment] = useState<AdminShipmentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [newStatus, setNewStatus] = useState<ShipmentStatus>("IN_TRANSIT");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [internalRemarks, setInternalRemarks] = useState("");
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState("");
  const [originalExpectedDate, setOriginalExpectedDate] = useState("");
  const [isCorrection, setIsCorrection] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");

  const [istClockPreview, setIstClockPreview] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [conflictNotice, setConflictNotice] = useState<string | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<{
    shipment: AdminShipmentDetail;
    trackingEvent: AdminTrackingHistoryEntry;
  } | null>(null);

  useEffect(() => {
    const updateClock = () => {
      setIstClockPreview(formatIstDateTime(new Date().toISOString()));
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const hydrateFormFromShipment = useCallback((data: AdminShipmentDetail) => {
    setShipment(data);
    setLocation(data.currentLocation || data.origin);
    const expStr = toDateInputValue(data.expectedDeliveryDate);
    setExpectedDeliveryDate(expStr);
    setOriginalExpectedDate(expStr);
    setIsCorrection(false);
    setCorrectionReason("");
    setInternalRemarks("");
    setIdempotencyKey(
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${data.id}-${Date.now()}`
    );

    const allowed = ALLOWED_TRANSITIONS[data.currentStatus];
    const defaultNext = allowed[0] ?? data.currentStatus;
    setNewStatus(defaultNext);
    setDescription(STATUS_DESCRIPTION_SUGGESTIONS[defaultNext]?.[0] ?? "");
  }, []);

  const loadShipment = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchShipmentById(id);
      hydrateFormFromShipment(data);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(
        err instanceof Error ? err.message : "Unable to load shipment."
      );
    } finally {
      setIsLoading(false);
    }
  }, [hydrateFormFromShipment, id, router]);

  useEffect(() => {
    void loadShipment();
  }, [loadShipment]);

  const isTerminal = shipment
    ? TERMINAL_STATUSES.has(shipment.currentStatus)
    : false;

  const availableStatuses = shipment
    ? isTerminal && isCorrection
      ? ALL_SHIPMENT_STATUSES.filter((s) => s !== shipment.currentStatus)
      : ALLOWED_TRANSITIONS[shipment.currentStatus]
    : [];

  const handleStatusChange = (next: ShipmentStatus) => {
    setNewStatus(next);
    const firstSuggestion = STATUS_DESCRIPTION_SUGGESTIONS[next]?.[0];
    if (firstSuggestion) {
      setDescription(firstSuggestion);
    }
  };

  const handleReset = () => {
    if (!shipment) return;
    hydrateFormFromShipment(shipment);
    setFormError(null);
    setConflictNotice(null);
  };

  const handleOpenConfirm = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!shipment || isSubmitting) return;

    if (isTerminal && !isCorrection) {
      setFormError(
        "This shipment is in a terminal status. Enable Terminal Correction Mode with a reason to proceed."
      );
      return;
    }

    if (isTerminal && isCorrection && correctionReason.trim().length < 8) {
      setFormError(
        "Please provide an explicit correction reason (at least 8 characters)."
      );
      return;
    }

    if (location.trim().length < 2) {
      setFormError("Current location must be at least 2 characters.");
      return;
    }

    if (description.trim().length < 4) {
      setFormError("Public tracking description must be at least 4 characters.");
      return;
    }

    if (
      expectedDeliveryDate &&
      Date.parse(expectedDeliveryDate) <
        Date.parse(toDateInputValue(shipment.bookingDate))
    ) {
      setFormError("Expected delivery date cannot precede the booking date.");
      return;
    }

    setFormError(null);
    setConflictNotice(null);
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    if (!shipment || isSubmitting) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const dateChanged = expectedDeliveryDate !== originalExpectedDate;
      const result = await updateShipmentStatus(shipment.id, {
        status: newStatus,
        location: location.trim(),
        description: description.trim(),
        internalRemarks: internalRemarks.trim() || undefined,
        expectedDeliveryDate: dateChanged
          ? expectedDeliveryDate || null
          : undefined,
        clearExpectedDeliveryDate: dateChanged && !expectedDeliveryDate,
        expectedVersion: shipment.version,
        isCorrection,
        correctionReason: isCorrection ? correctionReason.trim() : undefined,
        idempotencyKey,
      });

      setConfirmOpen(false);
      hydrateFormFromShipment(result.shipment);
      setSuccessData({
        shipment: result.shipment,
        trackingEvent: result.trackingEvent,
      });
    } catch (err) {
      setConfirmOpen(false);
      if (err instanceof ApiClientError) {
        if (err.status === 401) {
          router.replace("/login");
          return;
        }
        if (
          err.code === "CONCURRENT_UPDATE_CONFLICT" &&
          err.details &&
          typeof err.details === "object" &&
          "latestShipment" in err.details
        ) {
          const latest = (
            err.details as { latestShipment?: AdminShipmentDetail }
          ).latestShipment;
          if (latest) {
            hydrateFormFromShipment(latest);
          }
          setConflictNotice(
            "Another administrator updated this shipment while you were editing. The latest shipment state has been loaded—please review it before submitting again."
          );
          return;
        }
        setFormError(err.message);
      } else {
        setFormError("Unable to save status update right now.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDateRevised = expectedDeliveryDate !== originalExpectedDate;
  const suggestions = STATUS_DESCRIPTION_SUGGESTIONS[newStatus] ?? [];

  return (
    <>
      {shipment ? (
        <StatusUpdateConfirmationModal
          isOpen={confirmOpen}
          trackingNumber={shipment.trackingNumber}
          previousStatus={shipment.currentStatus}
          newStatus={newStatus}
          location={location.trim()}
          description={description.trim()}
          isTerminalCorrection={isTerminal && isCorrection}
          isSubmitting={isSubmitting}
          onConfirm={() => void handleConfirmSubmit()}
          onGoBack={() => setConfirmOpen(false)}
        />
      ) : null}

      <StatusUpdateSuccessModal
        shipment={successData?.shipment ?? null}
        trackingEvent={successData?.trackingEvent ?? null}
        onClose={() => setSuccessData(null)}
      />

      <AdminLayout
        pageTitle="Update Shipment Status"
        breadcrumb={[
          "Admin",
          "Shipments",
          shipment?.trackingNumber ?? id,
          "Update Status",
        ]}
      >
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={
                shipment
                  ? `/shipments/${encodeURIComponent(shipment.id)}`
                  : "/shipments"
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-charcoal"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Shipment Details
            </Link>
          </div>

          {isLoading ? (
            <Card className="p-10 text-center text-xs text-zinc-500">
              Loading shipment details from PostgreSQL...
            </Card>
          ) : loadError ? (
            <Card className="border-red-200 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-red-700">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <p className="text-sm font-medium">{loadError}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadShipment()}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </Button>
              </div>
            </Card>
          ) : shipment ? (
            <>
              {/* 4.1 SHIPMENT SUMMARY CARD */}
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-lg font-bold text-charcoal">
                      {shipment.trackingNumber}
                    </span>
                    <StatusBadge status={shipment.currentStatus} />
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">
                    Version #{shipment.version}
                  </span>
                </div>

                <div className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-zinc-400">Sender Name</p>
                    <p className="mt-0.5 font-semibold text-charcoal">
                      {shipment.senderName}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Receiver Name</p>
                    <p className="mt-0.5 font-semibold text-charcoal">
                      {shipment.receiverName}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Origin → Destination</p>
                    <p className="mt-0.5 font-semibold text-charcoal">
                      {shipment.origin} → {shipment.destination}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Latest Recorded Location</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-charcoal">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      {shipment.currentLocation || shipment.origin}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Booking Date</p>
                    <p className="mt-0.5 font-semibold text-charcoal">
                      {formatDate(shipment.bookingDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Expected Delivery Date</p>
                    <p className="mt-0.5 font-semibold text-charcoal">
                      {formatDate(shipment.expectedDeliveryDate)}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-zinc-400">Last Updated (IST)</p>
                    <p className="mt-0.5 font-semibold text-charcoal">
                      {formatIstDateTime(shipment.updatedAt)}
                    </p>
                  </div>
                </div>
              </Card>

              {conflictNotice ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs font-medium text-amber-900"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{conflictNotice}</span>
                </div>
              ) : null}

              {formError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              ) : null}

              {/* 4.2 UPDATE STATUS FORM */}
              <Card>
                <form
                  onSubmit={handleOpenConfirm}
                  className="space-y-6"
                  noValidate
                >
                  {isTerminal ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold">
                          Shipment is currently in terminal status (
                          {SHIPMENT_STATUS_LABELS[shipment.currentStatus]}).
                        </p>
                        <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={isCorrection}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setIsCorrection(checked);
                              if (checked) {
                                const firstOther = ALL_SHIPMENT_STATUSES.find(
                                  (s) => s !== shipment.currentStatus
                                );
                                if (firstOther) handleStatusChange(firstOther);
                              }
                            }}
                            className="h-4 w-4 accent-accent"
                          />
                          Enable Terminal Correction
                        </label>
                      </div>

                      {isCorrection ? (
                        <div className="mt-3">
                          <Input
                            id="correctionReason"
                            label="Explicit Correction Reason *"
                            placeholder="Explain why this terminal status is being amended (min 8 chars)..."
                            value={correctionReason}
                            onChange={(e) =>
                              setCorrectionReason(e.target.value)
                            }
                          />
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="grid gap-5 md:grid-cols-2">
                    {/* FIELD 1: NEW SHIPMENT STATUS */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="newStatus"
                        className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                      >
                        New Shipment Status *
                      </label>
                      <select
                        id="newStatus"
                        value={newStatus}
                        disabled={availableStatuses.length === 0}
                        onChange={(e) =>
                          handleStatusChange(e.target.value as ShipmentStatus)
                        }
                        className="h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-charcoal focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-50"
                      >
                        {ALL_SHIPMENT_STATUSES.map((status) => {
                          const allowed = availableStatuses.includes(status);
                          return (
                            <option
                              key={status}
                              value={status}
                              disabled={!allowed}
                            >
                              {SHIPMENT_STATUS_LABELS[status]}
                              {!allowed ? " (Unavailable transition)" : ""}
                            </option>
                          );
                        })}
                      </select>
                      <p className="text-[11px] text-zinc-400">
                        Only valid courier transitions from{" "}
                        {SHIPMENT_STATUS_LABELS[shipment.currentStatus]} are
                        enabled.
                      </p>
                    </div>

                    {/* FIELD 2: CURRENT LOCATION */}
                    <Input
                      id="location"
                      label="Current Location *"
                      placeholder="e.g. Indore Sorting Hub"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      hint="Visible to customers on the tracking timeline."
                    />
                  </div>

                  {/* FIELD 3: PUBLIC TRACKING DESCRIPTION */}
                  <div className="space-y-2">
                    <label
                      htmlFor="description"
                      className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                    >
                      Public Tracking Description *
                    </label>
                    <textarea
                      id="description"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Customer-visible description of this shipment event..."
                      className="w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm text-charcoal placeholder:text-zinc-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                    />
                    {suggestions.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400">
                          <Sparkles className="h-3 w-3 text-accent" />
                          Suggested:
                        </span>
                        {suggestions.map((text) => (
                          <button
                            key={text}
                            type="button"
                            onClick={() => setDescription(text)}
                            className="cursor-pointer rounded-full border border-border-subtle bg-canvas px-3 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-accent/50 hover:text-charcoal"
                          >
                            {text}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {/* FIELD 4: INTERNAL ADMIN REMARKS */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="internalRemarks"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-600"
                    >
                      <Lock className="h-3.5 w-3.5 text-accent" />
                      Internal Admin Remarks (Optional · Admin Only)
                    </label>
                    <textarea
                      id="internalRemarks"
                      rows={2}
                      value={internalRemarks}
                      onChange={(e) => setInternalRemarks(e.target.value)}
                      placeholder="Private remarks for dispatchers (never exposed to public tracking APIs)..."
                      className="w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm text-charcoal placeholder:text-zinc-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                    />
                  </div>

                  {/* FIELD 5 & 6: AUTHORITATIVE IST PREVIEW & EXPECTED DELIVERY */}
                  <div className="grid gap-5 rounded-2xl border border-border-subtle bg-canvas p-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        <Clock className="h-3.5 w-3.5 text-accent" />
                        Server Event Timestamp (Asia/Kolkata)
                      </span>
                      <p className="font-mono text-sm font-semibold text-charcoal">
                        {istClockPreview || "Calculating IST..."}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Authoritative UTC timestamp is generated by the backend
                        on confirmation.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="expectedDeliveryDate"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500"
                        >
                          <Calendar className="h-3.5 w-3.5 text-accent" />
                          Expected Delivery Date (Optional)
                        </label>
                        {isDateRevised ? (
                          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-semibold text-orange-800">
                            Date Revised
                          </span>
                        ) : null}
                      </div>
                      <input
                        id="expectedDeliveryDate"
                        type="date"
                        value={expectedDeliveryDate}
                        onChange={(e) =>
                          setExpectedDeliveryDate(e.target.value)
                        }
                        className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-charcoal focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* FORM ACTIONS */}
                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={() =>
                        router.push(
                          `/shipments/${encodeURIComponent(shipment.id)}`
                        )
                      }
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="md"
                      onClick={handleReset}
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset Form
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={
                        isSubmitting ||
                        (isTerminal && !isCorrection) ||
                        availableStatuses.length === 0
                      }
                    >
                      <RefreshCw className="h-4 w-4" />
                      Update Shipment Status
                    </Button>
                  </div>
                </form>
              </Card>
            </>
          ) : null}
        </div>
      </AdminLayout>
    </>
  );
}
