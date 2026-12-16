export type ShipmentStatus =
  | "BOOKED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "ARRIVED_AT_HUB"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "DELIVERY_FAILED"
  | "RETURNED"
  | "ON_HOLD"
  | "CANCELLED";

export interface TrackingHistoryEntry {
  id: string;
  status: ShipmentStatus;
  location: string;
  eventDate: string;
  eventTime: string;
  eventTimestamp?: string;
  description: string;
}

/**
 * Customer-safe public shipment DTO returned by
 * GET /api/shipments/track/:trackingNumber.
 */
export interface PublicShipment {
  trackingNumber: string;
  currentStatus: ShipmentStatus;
  currentLocation?: string | null;
  bookingDate: string;
  origin: string;
  destination: string;
  shipmentType: string;
  expectedDeliveryDate?: string | null;
  updatedAt: string;
  trackingHistory: TrackingHistoryEntry[];
}

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  BOOKED: "Booked",
  PICKED_UP: "Picked Up",
  IN_TRANSIT: "In Transit",
  ARRIVED_AT_HUB: "Arrived at Hub",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  DELIVERY_FAILED: "Delivery Failed",
  RETURNED: "Returned",
  ON_HOLD: "On Hold",
  CANCELLED: "Cancelled",
};

export const TERMINAL_STATUSES = new Set<ShipmentStatus>([
  "DELIVERED",
  "RETURNED",
  "CANCELLED",
]);
