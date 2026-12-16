"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Printer,
  QrCode,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { resolveBackendAssetUrl } from "@/lib/api/settings";
import type { ReceiptFormat, ShipmentReceiptData } from "@/types/receipt";

export interface AwbReceiptViewProps {
  data: ShipmentReceiptData;
  format: ReceiptFormat;
  onFormatChange: (format: ReceiptFormat) => void;
  onDownloadPdf: (format: ReceiptFormat) => void;
  isDownloadingPdf?: boolean;
}

function joinParts(parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join(", ");
}

export function AwbReceiptView({
  data,
  format,
  onFormatChange,
  onDownloadPdf,
  isDownloadingPdf = false,
}: AwbReceiptViewProps) {
  const [copied, setCopied] = useState(false);
  const { shipment, company, trackingUrl, barcodeDataUrl, qrDataUrl } = data;
  const logoSrc = resolveBackendAssetUrl(company.logoUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shipment.trackingNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement("textarea");
      el.value = shipment.trackingNumber;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const companyLocation = joinParts([
    company.address,
    company.city,
    company.state,
    company.pincode,
  ]);
  const companyContacts = joinParts([
    company.phone ? `Tel: ${company.phone}` : null,
    company.supportEmail,
    company.websiteUrl,
  ]);

  return (
    <div className="space-y-5">
      <style jsx global>{`
        @media print {
          @page {
            size: ${format === "label" ? "4in 6in" : "A4"};
            margin: ${format === "label" ? "3mm" : "10mm"};
          }
        }
      `}</style>

      {/* Toolbar — hidden on print */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-white p-4 print:hidden">
        <div className="inline-flex rounded-xl border border-border-subtle bg-canvas p-1">
          <button
            type="button"
            onClick={() => onFormatChange("a4")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              format === "a4"
                ? "bg-charcoal text-white"
                : "text-zinc-600 hover:text-charcoal"
            }`}
          >
            A4 Consignment Receipt
          </button>
          <button
            type="button"
            onClick={() => onFormatChange("label")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              format === "label"
                ? "bg-charcoal text-white"
                : "text-zinc-600 hover:text-charcoal"
            }`}
          >
            4&times;6 Compact Shipping Label
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void handleCopy()}>
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied ID
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Tracking Number
              </>
            )}
          </Button>

          <a
            href={trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-white px-3 text-xs font-medium text-charcoal hover:bg-surface-muted"
          >
            <ExternalLink className="h-3.5 w-3.5 text-accent" />
            Customer Tracking
          </a>

          <Button
            variant="outline"
            size="sm"
            disabled={isDownloadingPdf}
            onClick={() => onDownloadPdf(format)}
          >
            {isDownloadingPdf ? (
              <FileText className="h-3.5 w-3.5 animate-pulse" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {isDownloadingPdf
              ? "Generating PDF..."
              : `Download ${format === "label" ? "4x6 Label" : "A4"} PDF`}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            Print {format === "label" ? "Label" : "AWB Receipt"}
          </Button>
        </div>
      </div>

      {/* Printable Document Area */}
      {format === "label" ? (
        <div className="mx-auto w-full max-w-[4in] rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-zinc-900 shadow-xs print:max-w-none print:rounded-none print:border print:shadow-none">
          {/* Top Brand Bar */}
          <div className="flex items-center justify-between gap-2 bg-zinc-900 px-3 py-2 text-white">
            <div className="flex min-w-0 items-center gap-2">
              {logoSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoSrc}
                  alt={company.companyName}
                  className="h-7 w-7 shrink-0 rounded bg-white object-contain p-0.5"
                />
              ) : null}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold leading-tight">
                  {company.companyName}
                </p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-orange-300">
                  Shipping Label
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase">
                {shipment.shipmentType}
              </p>
              <p className="text-[9px] text-zinc-300">
                {shipment.bookingDateIst.split(" ")[0]}
              </p>
            </div>
          </div>

          {/* Route Strip */}
          <div className="mt-2.5 border border-zinc-300 bg-zinc-50 px-2.5 py-2">
            <p className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
              Route
            </p>
            <p className="mt-0.5 truncate text-sm font-bold text-zinc-900">
              {shipment.origin} &rarr; {shipment.destination}
            </p>
          </div>

          {/* Barcode */}
          <div className="mt-2.5 flex flex-col items-center border-b border-zinc-200 pb-2.5 text-center">
            <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
              AWB / Tracking Number
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={barcodeDataUrl}
              alt={`CODE128 Barcode for ${shipment.trackingNumber}`}
              className="mx-auto max-h-20 w-auto max-w-full object-contain"
            />
          </div>

          {/* Deliver To */}
          <div className="mt-2.5 border-b border-zinc-200 pb-2.5">
            <p className="text-[9px] font-bold uppercase tracking-wider text-orange-700">
              Deliver To (Receiver)
            </p>
            <p className="mt-0.5 text-sm font-bold text-zinc-900">
              {shipment.receiverName}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-zinc-700">
              {joinParts([
                shipment.receiverAddress,
                shipment.receiverCity,
                shipment.receiverState,
              ])}{" "}
              - {shipment.receiverPincode}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-zinc-900">
              Tel: {shipment.receiverPhone}
            </p>
          </div>

          {/* Sender + Consignment */}
          <div className="mt-2.5 grid grid-cols-2 gap-3 border-b border-zinc-200 pb-2.5 text-[10px]">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                From (Sender)
              </p>
              <p className="mt-0.5 font-bold text-zinc-900">
                {shipment.senderName}
              </p>
              <p className="text-zinc-600">
                {shipment.senderCity}, {shipment.senderState} -{" "}
                {shipment.senderPincode}
              </p>
              <p className="text-zinc-700">Tel: {shipment.senderPhone}</p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                Consignment
              </p>
              <p className="mt-0.5 font-semibold text-zinc-900">
                Pkgs: {shipment.packageCount} | Wt: {shipment.weight} kg
              </p>
              <p className="text-zinc-600">
                Est. Delivery: {shipment.expectedDeliveryIst ?? "Not specified"}
              </p>
              <p className="line-clamp-2 text-zinc-600">
                {shipment.parcelDescription || "General Parcel"}
              </p>
            </div>
          </div>

          {/* QR Code Footer */}
          <div className="mt-2.5 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt={`Tracking QR code for ${shipment.trackingNumber}`}
              className="h-20 w-20 shrink-0 border border-zinc-200 p-0.5"
            />
            <div className="min-w-0 flex-1 text-[10px]">
              <p className="inline-flex items-center gap-1 font-bold uppercase text-zinc-900">
                <QrCode className="h-3 w-3" />
                Scan to Track Live
              </p>
              <p className="mt-0.5 break-all font-mono text-[9px] text-zinc-600">
                {trackingUrl}
              </p>
              {companyContacts ? (
                <p className="mt-1 truncate text-[9px] text-zinc-500">
                  {companyContacts}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[210mm] rounded-2xl border border-zinc-300 bg-white p-7 text-zinc-900 shadow-xs print:max-w-none print:rounded-none print:border-zinc-900 print:p-5 print:shadow-none">
          {/* A4 Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl bg-zinc-900 p-5 text-white print:rounded-none">
            <div className="flex min-w-0 items-start gap-4">
              {logoSrc ? (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoSrc}
                    alt={company.companyName}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : null}
              <div className="min-w-0">
                <h2 className="text-xl font-bold tracking-tight">
                  {company.companyName}
                </h2>
                {company.tagline ? (
                  <p className="text-xs font-medium text-orange-300">
                    {company.tagline}
                  </p>
                ) : null}
                {companyLocation ? (
                  <p className="mt-1 text-[11px] text-zinc-300">
                    {companyLocation}
                  </p>
                ) : null}
                {companyContacts ? (
                  <p className="text-[11px] text-zinc-300">
                    {companyContacts}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-widest text-orange-400">
                Air Waybill / Consignment Receipt
              </p>
              <p className="mt-1 font-mono text-lg font-bold">
                {shipment.trackingNumber}
              </p>
              <p className="mt-1 text-xs text-zinc-300">
                Booked: {shipment.bookingDateIst}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-orange-200">
                Service: {shipment.shipmentType} &bull; {shipment.statusLabel}
              </p>
            </div>
          </div>

          {/* Barcode + QR Section */}
          <div className="mt-4 grid grid-cols-1 items-center gap-4 rounded-xl border border-zinc-300 bg-zinc-50 p-4 sm:grid-cols-12 print:rounded-none">
            <div className="sm:col-span-7">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Consignment Barcode (CODE128)
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={barcodeDataUrl}
                alt={`CODE128 Barcode for ${shipment.trackingNumber}`}
                className="max-h-24 w-auto max-w-full object-contain"
              />
            </div>

            <div className="flex items-center gap-3 border-t border-zinc-200 pt-3 sm:col-span-5 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`QR Code for ${shipment.trackingNumber}`}
                className="h-24 w-24 shrink-0 border border-zinc-200 bg-white p-1"
              />
              <div className="min-w-0 text-xs">
                <p className="font-bold uppercase tracking-wide text-zinc-900">
                  Track Online
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-600">
                  Scan QR code on mobile to open public shipment tracking.
                </p>
                <p className="mt-1 break-all font-mono text-[10px] text-zinc-700">
                  {trackingUrl}
                </p>
              </div>
            </div>
          </div>

          {/* Origin / Destination / Expected Delivery Strip */}
          <div className="mt-4 grid grid-cols-3 gap-4 rounded-xl border border-orange-200 bg-orange-50/60 px-4 py-3 print:rounded-none print:border-zinc-400 print:bg-zinc-50">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-orange-800 print:text-zinc-600">
                Origin
              </p>
              <p className="mt-0.5 text-sm font-bold text-zinc-900">
                {shipment.origin}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-orange-800 print:text-zinc-600">
                Destination
              </p>
              <p className="mt-0.5 text-sm font-bold text-zinc-900">
                {shipment.destination}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-orange-800 print:text-zinc-600">
                Expected Delivery
              </p>
              <p className="mt-0.5 text-sm font-bold text-zinc-900">
                {shipment.expectedDeliveryIst ?? "Not specified"}
              </p>
            </div>
          </div>

          {/* Sender & Receiver Info */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-zinc-300 print:rounded-none">
              <div className="bg-zinc-100 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-800">
                Sender Information
              </div>
              <div className="space-y-1 p-3.5 text-xs">
                <p className="text-sm font-bold text-zinc-900">
                  {shipment.senderName}
                </p>
                <p className="text-zinc-700">Phone: {shipment.senderPhone}</p>
                <p className="text-zinc-600">{shipment.senderAddress}</p>
                <p className="font-semibold text-zinc-900">
                  {shipment.senderCity}, {shipment.senderState} -{" "}
                  {shipment.senderPincode}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-zinc-300 print:rounded-none">
              <div className="bg-zinc-100 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-800">
                Receiver Information
              </div>
              <div className="space-y-1 p-3.5 text-xs">
                <p className="text-sm font-bold text-zinc-900">
                  {shipment.receiverName}
                </p>
                <p className="text-zinc-700">Phone: {shipment.receiverPhone}</p>
                <p className="text-zinc-600">{shipment.receiverAddress}</p>
                <p className="font-semibold text-zinc-900">
                  {shipment.receiverCity}, {shipment.receiverState} -{" "}
                  {shipment.receiverPincode}
                </p>
              </div>
            </div>
          </div>

          {/* Consignment Details */}
          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-300 print:rounded-none">
            <div className="bg-zinc-100 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-800">
              Shipment Information (Non-Negotiable Consignment Receipt)
            </div>
            <div className="grid grid-cols-2 gap-4 p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-zinc-500">
                  Number of Packages
                </p>
                <p className="mt-0.5 font-semibold text-zinc-900">
                  {shipment.packageCount}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-zinc-500">
                  Actual Weight
                </p>
                <p className="mt-0.5 font-semibold text-zinc-900">
                  {shipment.weight} kg
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-zinc-500">
                  Dimensions
                </p>
                <p className="mt-0.5 font-semibold text-zinc-900">
                  {shipment.dimensions || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-zinc-500">
                  Declared Value
                </p>
                <p className="mt-0.5 font-semibold text-zinc-900">
                  {shipment.declaredValue !== null
                    ? `INR ${shipment.declaredValue.toLocaleString("en-IN")}`
                    : "Not declared"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] font-bold uppercase text-zinc-500">
                  Parcel Description
                </p>
                <p className="mt-0.5 font-semibold text-zinc-900">
                  {shipment.parcelDescription || "General Parcel"}
                </p>
              </div>
              {shipment.specialInstructions ? (
                <div className="col-span-2 sm:col-span-3">
                  <p className="text-[10px] font-bold uppercase text-zinc-500">
                    Special Instructions
                  </p>
                  <p className="mt-0.5 text-zinc-800">
                    {shipment.specialInstructions}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Footer & Authorized Signature */}
          <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-zinc-300 p-4 text-xs sm:grid-cols-12 print:rounded-none">
            <div className="space-y-1.5 sm:col-span-8">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-800">
                Customer Tracking &amp; Consignment Terms
              </p>
              <p className="text-[11px] text-zinc-600">
                Track live shipment milestones anytime at{" "}
                <span className="font-mono font-semibold text-zinc-900">
                  {trackingUrl}
                </span>
              </p>
              {company.receiptFooter ? (
                <p className="text-[11px] text-zinc-700">
                  {company.receiptFooter}
                </p>
              ) : null}
              {company.receiptTerms ? (
                <p className="whitespace-pre-line text-[11px] leading-relaxed text-zinc-600">
                  {company.receiptTerms}
                </p>
              ) : (
                <p className="text-[11px] text-zinc-500">
                  Consignment receipt terms can be configured in Company Settings.
                </p>
              )}
              {company.gstNumber || company.registrationNumber ? (
                <p className="pt-1 font-mono text-[10px] text-zinc-600">
                  {joinParts([
                    company.gstNumber ? `GSTIN: ${company.gstNumber}` : null,
                    company.registrationNumber
                      ? `Reg. No: ${company.registrationNumber}`
                      : null,
                  ])}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col items-center justify-between border-t border-zinc-200 pt-3 sm:col-span-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Authorized Signature
              </p>
              <div className="mt-10 w-full border-t border-zinc-400 pt-1.5 text-center text-[10px] font-semibold text-zinc-600">
                {company.companyName}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
