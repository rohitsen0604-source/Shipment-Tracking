import type { ShipmentStatus } from "./shipment";

export type ReceiptFormat = "a4" | "label";

export interface ShipmentReceiptData {
  shipment: {
    id: string;
    trackingNumber: string;
    senderName: string;
    senderPhone: string;
    senderAddress: string | null;
    senderCity: string;
    senderState: string;
    senderPincode: string;
    receiverName: string;
    receiverPhone: string;
    receiverAddress: string | null;
    receiverCity: string;
    receiverState: string;
    receiverPincode: string;
    origin: string;
    destination: string;
    shipmentType: string;
    parcelDescription: string | null;
    packageCount: number;
    weight: number;
    dimensions: string | null;
    declaredValue: number | null;
    currentStatus: ShipmentStatus;
    statusLabel: string;
    bookingDate: string;
    bookingDateIst: string;
    expectedDeliveryDate: string | null;
    expectedDeliveryIst: string | null;
    specialInstructions: string | null;
    updatedAt: string;
  };
  company: {
    companyName: string;
    tagline: string | null;
    logoUrl: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    phone: string | null;
    supportEmail: string | null;
    websiteUrl: string | null;
    businessHours: string | null;
    gstNumber: string | null;
    registrationNumber: string | null;
    customerTrackingUrl: string;
    defaultSupportMessage: string | null;
    receiptFooter: string | null;
    receiptTerms: string | null;
  };
  trackingUrl: string;
  barcodeDataUrl: string;
  qrDataUrl: string;
}
