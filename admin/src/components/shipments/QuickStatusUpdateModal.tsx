"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ExternalLink,
  RefreshCw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ApiClientError } from "@/lib/api/client";
import { updateShipmentStatus } from "@/lib/api/shipments";
import {
  ALL_SHIPMENT_STATUSES,
  ALLOWED_TRANSITIONS,
  SHIPMENT_STATUS_LABELS,
  STATUS_DESCRIPTION_SUGGESTIONS,
  TERMINAL_STATUSES,
  type AdminShipmentDetail,
  type AdminShipmentItem,
  type ShipmentStatus,
  type UpdateShipmentStatusResult,
} from "@/types/shipment";

export interface QuickStatusUpdateModalProps {
  shipment: AdminShipmentItem | AdminShipmentDetail | null;
  onClose: () => void;
  onSuccess: (result: UpdateShipmentStatusResult) => void;
}

export function QuickStatusUpdateModal({
  shipment,
  onClose,
  onSuccess,
}: QuickStatusUpdateModalProps) {
  const router = useRouter();
  const [currentSnapshot, setCurrentSnapshot] = useState<
    AdminShipmentItem | AdminShipmentDetail | null
  >(shipment);

  const isTerminal = currentSnapshot
    ? TERMINAL_STATUSES.has(currentSnapshot.currentStatus)
    : false;

  const [isCorrection, setIsCorrection] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [newStatus, setNewStatus] = useState<ShipmentStatus>("IN_TRANSIT");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [internalRemarks, setInternalRemarks] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    if (!shipment) {
      setCurrentSnapshot(null);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    setCurrentSnapshot(shipment);
    setError(null);
    setIsCorrection(false);
    setCorrectionReason("");
    setInternalRemarks("");
    setLocation(shipment.currentLocation || shipment.origin);
    setIdempotencyKey(
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${shipment.id}-${Date.now()}`
    );

    const allowed = ALLOWED_TRANSITIONS[shipment.currentStatus];
    const defaultNext = allowed[0] ?? shipment.currentStatus;
    setNewStatus(defaultNext);
    setDescription(STATUS_DESCRIPTION_SUGGESTIONS[defaultNext]?.[0] ?? "");

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSubmitting, onClose, shipment]);

  if (!shipment || !currentSnapshot) return null;

  const availableStatuses =
    isTerminal && isCorrection
      ? ALL_SHIPMENT_STATUSES.filter((s) => s !== currentSnapshot.currentStatus)
      : ALLOWED_TRANSITIONS[currentSnapshot.currentStatus];

  const handleStatusSelect = (next: ShipmentStatus) => {
    setNewStatus(next);
    const suggestion = STATUS_DESCRIPTION_SUGGESTIONS[next]?.[0];
    if (suggestion) {
      setDescription(suggestion);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!location.trim() || location.trim().length < 2) {
      setError("Please enter the current location (at least 2 characters).");
      return;
    }
    if (!description.trim() || description.trim().length < 4) {
      setError("Please enter a public tracking description.");
      return;
    }
    if (isTerminal && (!isCorrection || correctionReason.trim().length < 8)) {
      setError(
        "Terminal status requires correction mode with an explicit reason (min 8 characters)."
      );
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await updateShipmentStatus(currentSnapshot.id, {
        status: newStatus,
        location: location.trim(),
        description: description.trim(),
        internalRemarks: internalRemarks.trim() || undefined,
        expectedVersion: currentSnapshot.version,
        isCorrection,
        correctionReason: isCorrection ? correctionReason.trim() : undefined,
        idempotencyKey,
      });

      onSuccess(result);
    } catch (err) {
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
            setCurrentSnapshot(latest);
            setLocation(latest.currentLocation || latest.origin);
          }
          setError(
            "This shipment was updated elsewhere. The latest state is loaded above—review and submit again."
          );
          return;
        }
        setError(err.message);
      } else {
        setError("Unable to update shipment status right now.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-charcoal/60 p-0 backdrop-blur-xs sm:items-center sm:px-4 sm:py-6"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-update-title"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border-subtle bg-white p-6 shadow-[0_24px_64px_rgba(20,21,24,0.22)] sm:rounded-3xl sm:p-7"
        >
          <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-4">
            <div>
              <h2
                id="quick-update-title"
                className="text-base font-bold text-charcoal"
              >
                Quick Status Update
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-charcoal">
                  {currentSnapshot.trackingNumber}
                </span>
                <StatusBadge status={currentSnapshot.currentStatus} />
              </div>
            </div>

            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-surface-muted hover:text-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="mt-5 space-y-4"
            noValidate
          >
            {isTerminal ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <label className="flex cursor-pointer items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={isCorrection}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsCorrection(checked);
                      if (checked) {
                        const firstOther = ALL_SHIPMENT_STATUSES.find(
                          (s) => s !== currentSnapshot.currentStatus
                        );
                        if (firstOther) handleStatusSelect(firstOther);
                      }
                    }}
                    className="h-4 w-4 accent-accent"
                  />
                  Amend terminal status (Correction Mode)
                </label>
                {isCorrection ? (
                  <input
                    type="text"
                    value={correctionReason}
                    onChange={(e) => setCorrectionReason(e.target.value)}
                    placeholder="Mandatory correction reason (min 8 chars)"
                    className="mt-2.5 h-9 w-full rounded-lg border border-amber-300 bg-white px-3 text-xs text-charcoal focus:border-accent focus:outline-none"
                  />
                ) : null}
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="quick-new-status"
                className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
              >
                New Status
              </label>
              <select
                id="quick-new-status"
                value={newStatus}
                disabled={availableStatuses.length === 0}
                onChange={(e) =>
                  handleStatusSelect(e.target.value as ShipmentStatus)
                }
                className="h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-charcoal focus:border-accent focus:outline-none disabled:opacity-50"
              >
                {availableStatuses.length === 0 ? (
                  <option value={currentSnapshot.currentStatus}>
                    {SHIPMENT_STATUS_LABELS[currentSnapshot.currentStatus]} (Terminal)
                  </option>
                ) : (
                  availableStatuses.map((status) => (
                    <option key={status} value={status}>
                      {SHIPMENT_STATUS_LABELS[status]}
                    </option>
                  ))
                )}
              </select>
            </div>

            <Input
              id="quick-location"
              label="Current Location *"
              placeholder="e.g. Indore Sorting Hub"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="quick-description"
                className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
              >
                Public Description *
              </label>
              <textarea
                id="quick-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Customer-visible status milestone note..."
                className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm text-charcoal placeholder:text-zinc-400 focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="quick-remarks"
                className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
              >
                Internal Remarks (Optional · Admin Only)
              </label>
              <textarea
                id="quick-remarks"
                rows={2}
                value={internalRemarks}
                onChange={(e) => setInternalRemarks(e.target.value)}
                placeholder="Confidential dispatcher notes (hidden from customer)"
                className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-xs text-charcoal placeholder:text-zinc-400 focus:border-accent focus:outline-none"
              />
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
              <Link
                href={`/shipments/${encodeURIComponent(
                  currentSnapshot.id
                )}/update-status`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-accent"
              >
                Full Update Page
                <ExternalLink className="h-3 w-3" />
              </Link>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting || availableStatuses.length === 0}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      isSubmitting ? "animate-spin" : ""
                    }`}
                  />
                  {isSubmitting ? "Updating..." : "Confirm Update"}
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
