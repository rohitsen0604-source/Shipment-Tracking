"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  FileText,
  MapPin,
  Package,
  RotateCcw,
  Save,
  User,
  UserCheck,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { ShipmentSuccessModal } from "@/components/shipments/ShipmentSuccessModal";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ApiClientError } from "@/lib/api/client";
import { createShipment } from "@/lib/api/shipments";
import type { AdminShipmentDetail } from "@/types/shipment";

interface FormState {
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  senderAddress: string;
  senderCity: string;
  senderState: string;
  senderPincode: string;

  receiverName: string;
  receiverPhone: string;
  receiverEmail: string;
  receiverAddress: string;
  receiverCity: string;
  receiverState: string;
  receiverPincode: string;

  shipmentType: string;
  parcelDescription: string;
  packageCount: string;
  weight: string;
  dimensions: string;
  declaredValue: string;
  expectedDeliveryDate: string;

  origin: string;
  destination: string;
  bookingDate: string;

  specialInstructions: string;
  internalNotes: string;
}

const getTodayDateString = (): string =>
  new Date().toISOString().slice(0, 10);

const createInitialState = (): FormState => ({
  senderName: "",
  senderPhone: "",
  senderEmail: "",
  senderAddress: "",
  senderCity: "",
  senderState: "",
  senderPincode: "",

  receiverName: "",
  receiverPhone: "",
  receiverEmail: "",
  receiverAddress: "",
  receiverCity: "",
  receiverState: "",
  receiverPincode: "",

  shipmentType: "Express Delivery",
  parcelDescription: "",
  packageCount: "1",
  weight: "",
  dimensions: "",
  declaredValue: "",
  expectedDeliveryDate: "",

  origin: "",
  destination: "",
  bookingDate: getTodayDateString(),

  specialInstructions: "",
  internalNotes: "",
});

const SHIPMENT_TYPES = [
  "Domestic Courier",
  "Express Delivery",
  "Business Logistics",
  "Parcel Transportation",
];

type FieldErrors = Partial<Record<keyof FormState, string>>;

function validateForm(values: FormState): FieldErrors {
  const errors: FieldErrors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const pincodeRegex = /^\d{6}$/;

  const isPhoneValid = (raw: string) => {
    const digits = raw.trim().replace(/[\s+()-]/g, "");
    return /^\d{10,15}$/.test(digits);
  };

  if (values.senderName.trim().length < 2) {
    errors.senderName = "Sender full name is required.";
  }
  if (!isPhoneValid(values.senderPhone)) {
    errors.senderPhone = "Enter a valid 10–15 digit phone number.";
  }
  if (
    values.senderEmail.trim() &&
    !emailRegex.test(values.senderEmail.trim())
  ) {
    errors.senderEmail = "Enter a valid email address.";
  }
  if (values.senderAddress.trim().length < 5) {
    errors.senderAddress = "Sender address must be at least 5 characters.";
  }
  if (values.senderCity.trim().length < 2) {
    errors.senderCity = "Sender city is required.";
  }
  if (values.senderState.trim().length < 2) {
    errors.senderState = "Sender state is required.";
  }
  if (!pincodeRegex.test(values.senderPincode.trim())) {
    errors.senderPincode = "PIN code must be 6 digits.";
  }

  if (values.receiverName.trim().length < 2) {
    errors.receiverName = "Receiver full name is required.";
  }
  if (!isPhoneValid(values.receiverPhone)) {
    errors.receiverPhone = "Enter a valid 10–15 digit phone number.";
  }
  if (
    values.receiverEmail.trim() &&
    !emailRegex.test(values.receiverEmail.trim())
  ) {
    errors.receiverEmail = "Enter a valid email address.";
  }
  if (values.receiverAddress.trim().length < 5) {
    errors.receiverAddress = "Receiver address must be at least 5 characters.";
  }
  if (values.receiverCity.trim().length < 2) {
    errors.receiverCity = "Receiver city is required.";
  }
  if (values.receiverState.trim().length < 2) {
    errors.receiverState = "Receiver state is required.";
  }
  if (!pincodeRegex.test(values.receiverPincode.trim())) {
    errors.receiverPincode = "PIN code must be 6 digits.";
  }

  if (values.shipmentType.trim().length < 2) {
    errors.shipmentType = "Shipment type is required.";
  }
  if (values.parcelDescription.trim().length < 2) {
    errors.parcelDescription = "Parcel description is required.";
  }

  const pkgCount = Number(values.packageCount);
  if (!Number.isInteger(pkgCount) || pkgCount < 1) {
    errors.packageCount = "Package count must be a positive whole number.";
  }

  const weightNum = Number(values.weight);
  if (!Number.isFinite(weightNum) || weightNum <= 0) {
    errors.weight = "Weight must be greater than zero.";
  }

  if (values.declaredValue.trim()) {
    const valNum = Number(values.declaredValue);
    if (!Number.isFinite(valNum) || valNum < 0) {
      errors.declaredValue = "Declared value cannot be negative.";
    }
  }

  if (values.origin.trim().length < 2) {
    errors.origin = "Origin is required.";
  }
  if (values.destination.trim().length < 2) {
    errors.destination = "Destination is required.";
  } else if (
    values.origin.trim() &&
    values.origin.trim().toLowerCase() === values.destination.trim().toLowerCase()
  ) {
    errors.destination = "Origin and destination cannot be identical.";
  }

  if (values.bookingDate && Number.isNaN(Date.parse(values.bookingDate))) {
    errors.bookingDate = "Please provide a valid booking date.";
  }

  if (values.expectedDeliveryDate) {
    if (Number.isNaN(Date.parse(values.expectedDeliveryDate))) {
      errors.expectedDeliveryDate = "Please provide a valid delivery date.";
    } else if (
      values.bookingDate &&
      Date.parse(values.expectedDeliveryDate) < Date.parse(values.bookingDate)
    ) {
      errors.expectedDeliveryDate =
        "Expected delivery date cannot be before booking date.";
    }
  }

  return errors;
}

export default function CreateShipmentPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(createInitialState);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdShipment, setCreatedShipment] =
    useState<AdminShipmentDetail | null>(null);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleReset = () => {
    setForm(createInitialState());
    setFieldErrors({});
    setServerError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setServerError("Please review the highlighted fields before submitting.");
      return;
    }

    setFieldErrors({});
    setServerError(null);
    setIsSubmitting(true);

    try {
      const created = await createShipment({
        senderName: form.senderName.trim(),
        senderPhone: form.senderPhone.trim(),
        senderEmail: form.senderEmail.trim() || undefined,
        senderAddress: form.senderAddress.trim(),
        senderCity: form.senderCity.trim(),
        senderState: form.senderState.trim(),
        senderPincode: form.senderPincode.trim(),

        receiverName: form.receiverName.trim(),
        receiverPhone: form.receiverPhone.trim(),
        receiverEmail: form.receiverEmail.trim() || undefined,
        receiverAddress: form.receiverAddress.trim(),
        receiverCity: form.receiverCity.trim(),
        receiverState: form.receiverState.trim(),
        receiverPincode: form.receiverPincode.trim(),

        shipmentType: form.shipmentType.trim(),
        parcelDescription: form.parcelDescription.trim(),
        packageCount: Number(form.packageCount),
        weight: Number(form.weight),
        dimensions: form.dimensions.trim() || undefined,
        declaredValue: form.declaredValue.trim()
          ? Number(form.declaredValue)
          : undefined,

        origin: form.origin.trim(),
        destination: form.destination.trim(),
        bookingDate: form.bookingDate.trim() || undefined,
        expectedDeliveryDate: form.expectedDeliveryDate.trim() || undefined,

        specialInstructions: form.specialInstructions.trim() || undefined,
        internalNotes: form.internalNotes.trim() || undefined,
      });

      setCreatedShipment(created);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.status === 401) {
          router.replace("/login");
          return;
        }
        setServerError(err.message);
        if (err.details && typeof err.details === "object") {
          const mapped: FieldErrors = {};
          for (const [k, msgs] of Object.entries(
            err.details as Record<string, string[] | undefined>
          )) {
            if (Array.isArray(msgs) && msgs[0]) {
              mapped[k as keyof FormState] = msgs[0];
            }
          }
          setFieldErrors((prev) => ({ ...prev, ...mapped }));
        }
      } else {
        setServerError("Unable to create shipment right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <ShipmentSuccessModal
        shipment={createdShipment}
        onCreateAnother={() => {
          setCreatedShipment(null);
          handleReset();
        }}
      />

      <AdminLayout
        pageTitle="Create Shipment"
        breadcrumb={["Admin", "Shipments", "Create"]}
      >
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-charcoal">
                Book New Courier Consignment
              </h2>
              <p className="text-xs text-zinc-500">
                Tracking ID is automatically generated on the backend and saved
                with initial <span className="font-mono font-semibold">BOOKED</span> status.
              </p>
            </div>
          </div>

          {serverError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          ) : null}

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-6"
            noValidate
          >
            {/* SECTION A: SENDER DETAILS */}
            <Card className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-border-subtle pb-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal">
                    Section A · Sender Details
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Origin contact and pickup address
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Input
                  id="senderName"
                  label="Sender Full Name *"
                  placeholder="Northline Supply Co."
                  value={form.senderName}
                  onChange={(e) => updateField("senderName", e.target.value)}
                  error={fieldErrors.senderName}
                />
                <Input
                  id="senderPhone"
                  label="Sender Phone Number *"
                  placeholder="9876543210"
                  value={form.senderPhone}
                  onChange={(e) => updateField("senderPhone", e.target.value)}
                  error={fieldErrors.senderPhone}
                />
                <Input
                  id="senderEmail"
                  type="email"
                  label="Sender Email (Optional)"
                  placeholder="sender@company.example"
                  value={form.senderEmail}
                  onChange={(e) => updateField("senderEmail", e.target.value)}
                  error={fieldErrors.senderEmail}
                />
                <div className="sm:col-span-2 lg:col-span-3">
                  <Input
                    id="senderAddress"
                    label="Sender Address *"
                    placeholder="Plot 14, Industrial Estate, Phase II"
                    value={form.senderAddress}
                    onChange={(e) =>
                      updateField("senderAddress", e.target.value)
                    }
                    error={fieldErrors.senderAddress}
                  />
                </div>
                <Input
                  id="senderCity"
                  label="Sender City *"
                  placeholder="Mumbai"
                  value={form.senderCity}
                  onChange={(e) => updateField("senderCity", e.target.value)}
                  error={fieldErrors.senderCity}
                />
                <Input
                  id="senderState"
                  label="Sender State *"
                  placeholder="Maharashtra"
                  value={form.senderState}
                  onChange={(e) => updateField("senderState", e.target.value)}
                  error={fieldErrors.senderState}
                />
                <Input
                  id="senderPincode"
                  label="Sender Pincode *"
                  placeholder="400001"
                  maxLength={6}
                  value={form.senderPincode}
                  onChange={(e) => updateField("senderPincode", e.target.value)}
                  error={fieldErrors.senderPincode}
                />
              </div>
            </Card>

            {/* SECTION B: RECEIVER DETAILS */}
            <Card className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-border-subtle pb-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal">
                    Section B · Receiver Details
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Recipient contact and destination address
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Input
                  id="receiverName"
                  label="Receiver Full Name *"
                  placeholder="Aarav Mehta"
                  value={form.receiverName}
                  onChange={(e) => updateField("receiverName", e.target.value)}
                  error={fieldErrors.receiverName}
                />
                <Input
                  id="receiverPhone"
                  label="Receiver Phone Number *"
                  placeholder="9811122233"
                  value={form.receiverPhone}
                  onChange={(e) => updateField("receiverPhone", e.target.value)}
                  error={fieldErrors.receiverPhone}
                />
                <Input
                  id="receiverEmail"
                  type="email"
                  label="Receiver Email (Optional)"
                  placeholder="receiver@example.com"
                  value={form.receiverEmail}
                  onChange={(e) => updateField("receiverEmail", e.target.value)}
                  error={fieldErrors.receiverEmail}
                />
                <div className="sm:col-span-2 lg:col-span-3">
                  <Input
                    id="receiverAddress"
                    label="Receiver Address *"
                    placeholder="22 Residency Road, Ashok Nagar"
                    value={form.receiverAddress}
                    onChange={(e) =>
                      updateField("receiverAddress", e.target.value)
                    }
                    error={fieldErrors.receiverAddress}
                  />
                </div>
                <Input
                  id="receiverCity"
                  label="Receiver City *"
                  placeholder="Bengaluru"
                  value={form.receiverCity}
                  onChange={(e) => updateField("receiverCity", e.target.value)}
                  error={fieldErrors.receiverCity}
                />
                <Input
                  id="receiverState"
                  label="Receiver State *"
                  placeholder="Karnataka"
                  value={form.receiverState}
                  onChange={(e) => updateField("receiverState", e.target.value)}
                  error={fieldErrors.receiverState}
                />
                <Input
                  id="receiverPincode"
                  label="Receiver Pincode *"
                  placeholder="560001"
                  maxLength={6}
                  value={form.receiverPincode}
                  onChange={(e) =>
                    updateField("receiverPincode", e.target.value)
                  }
                  error={fieldErrors.receiverPincode}
                />
              </div>
            </Card>

            {/* SECTION C: SHIPMENT DETAILS */}
            <Card className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-border-subtle pb-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Package className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal">
                    Section C · Shipment Details
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Service classification, parcel contents, and measurements
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="shipmentType"
                    className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                  >
                    Shipment Type *
                  </label>
                  <select
                    id="shipmentType"
                    value={form.shipmentType}
                    onChange={(e) =>
                      updateField("shipmentType", e.target.value)
                    }
                    className="h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-charcoal focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                  >
                    {SHIPMENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.shipmentType ? (
                    <p className="text-xs font-medium text-red-600">
                      {fieldErrors.shipmentType}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <Input
                    id="parcelDescription"
                    label="Parcel Description *"
                    placeholder="Sealed hardware components & documentation"
                    value={form.parcelDescription}
                    onChange={(e) =>
                      updateField("parcelDescription", e.target.value)
                    }
                    error={fieldErrors.parcelDescription}
                  />
                </div>

                <Input
                  id="packageCount"
                  type="number"
                  min={1}
                  step={1}
                  label="Number of Packages *"
                  value={form.packageCount}
                  onChange={(e) => updateField("packageCount", e.target.value)}
                  error={fieldErrors.packageCount}
                />

                <Input
                  id="weight"
                  type="number"
                  min={0.01}
                  step="0.01"
                  label="Actual Weight (kg) *"
                  placeholder="2.5"
                  value={form.weight}
                  onChange={(e) => updateField("weight", e.target.value)}
                  error={fieldErrors.weight}
                />

                <Input
                  id="dimensions"
                  label="Dimensions (Optional)"
                  placeholder="30 x 20 x 15 cm"
                  value={form.dimensions}
                  onChange={(e) => updateField("dimensions", e.target.value)}
                  error={fieldErrors.dimensions}
                />

                <Input
                  id="declaredValue"
                  type="number"
                  min={0}
                  step="0.01"
                  label="Declared Value (Optional)"
                  placeholder="15000"
                  value={form.declaredValue}
                  onChange={(e) => updateField("declaredValue", e.target.value)}
                  error={fieldErrors.declaredValue}
                />

                <Input
                  id="expectedDeliveryDate"
                  type="date"
                  label="Expected Delivery Date (Optional)"
                  value={form.expectedDeliveryDate}
                  onChange={(e) =>
                    updateField("expectedDeliveryDate", e.target.value)
                  }
                  error={fieldErrors.expectedDeliveryDate}
                />
              </div>
            </Card>

            {/* SECTION D: ROUTE DETAILS */}
            <Card className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-border-subtle pb-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal">
                    Section D · Route Details
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Dispatch origin, destination hub, and booking date
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  id="origin"
                  label="Origin *"
                  placeholder="Mumbai Hub"
                  value={form.origin}
                  onChange={(e) => updateField("origin", e.target.value)}
                  error={fieldErrors.origin}
                />
                <Input
                  id="destination"
                  label="Destination *"
                  placeholder="Bengaluru Central"
                  value={form.destination}
                  onChange={(e) => updateField("destination", e.target.value)}
                  error={fieldErrors.destination}
                />
                <Input
                  id="bookingDate"
                  type="date"
                  label="Booking Date *"
                  value={form.bookingDate}
                  onChange={(e) => updateField("bookingDate", e.target.value)}
                  error={fieldErrors.bookingDate}
                />
              </div>
            </Card>

            {/* SECTION E: ADDITIONAL INFORMATION */}
            <Card className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-border-subtle pb-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-muted text-charcoal">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal">
                    Section E · Additional Information
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Handling notes and confidential internal comments
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="specialInstructions"
                    className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                  >
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    id="specialInstructions"
                    rows={3}
                    value={form.specialInstructions}
                    onChange={(e) =>
                      updateField("specialInstructions", e.target.value)
                    }
                    placeholder="Fragile handling, deliver before 5 PM..."
                    className="w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm text-charcoal placeholder:text-zinc-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="internalNotes"
                    className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                  >
                    Internal Admin Notes (Optional · Admin Only)
                  </label>
                  <textarea
                    id="internalNotes"
                    rows={3}
                    value={form.internalNotes}
                    onChange={(e) =>
                      updateField("internalNotes", e.target.value)
                    }
                    placeholder="Private operational notes (never exposed to public tracking)"
                    className="w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm text-charcoal placeholder:text-zinc-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                  />
                </div>
              </div>
            </Card>

            {/* FORM ACTION BUTTONS */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={isSubmitting}
                onClick={() => router.push("/shipments")}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="md"
                disabled={isSubmitting}
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4" />
                Reset Form
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? "Creating Shipment..." : "Create Shipment"}
              </Button>
            </div>
          </form>
        </div>
      </AdminLayout>
    </>
  );
}
