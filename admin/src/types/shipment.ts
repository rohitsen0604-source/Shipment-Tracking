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

export type TrackingEventType = "STATUS_UPDATE" | "CORRECTION";

export const ALL_SHIPMENT_STATUSES: ShipmentStatus[] = [
  "BOOKED",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED_AT_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "DELIVERY_FAILED",
  "RETURNED",
  "ON_HOLD",
  "CANCELLED",
];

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

export const ALLOWED_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  BOOKED: [
    "PICKED_UP",
    "IN_TRANSIT",
    "ARRIVED_AT_HUB",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "ON_HOLD",
    "CANCELLED",
  ],
  PICKED_UP: [
    "IN_TRANSIT",
    "ARRIVED_AT_HUB",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "ON_HOLD",
    "CANCELLED",
  ],
  IN_TRANSIT: [
    "IN_TRANSIT",
    "ARRIVED_AT_HUB",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "ON_HOLD",
    "DELIVERY_FAILED",
    "RETURNED",
  ],
  ARRIVED_AT_HUB: [
    "ARRIVED_AT_HUB",
    "IN_TRANSIT",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "ON_HOLD",
    "DELIVERY_FAILED",
    "RETURNED",
  ],
  OUT_FOR_DELIVERY: [
    "DELIVERED",
    "DELIVERY_FAILED",
    "ON_HOLD",
    "ARRIVED_AT_HUB",
    "IN_TRANSIT",
    "RETURNED",
  ],
  ON_HOLD: [
    "IN_TRANSIT",
    "ARRIVED_AT_HUB",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "RETURNED",
    "CANCELLED",
  ],
  DELIVERY_FAILED: [
    "OUT_FOR_DELIVERY",
    "ARRIVED_AT_HUB",
    "IN_TRANSIT",
    "ON_HOLD",
    "RETURNED",
    "DELIVERED",
  ],
  DELIVERED: [],
  RETURNED: [],
  CANCELLED: [],
};

export const STATUS_DESCRIPTION_SUGGESTIONS: Record<ShipmentStatus, string[]> = {
  BOOKED: [
    "Shipment booked and airway bill generated.",
    "Consignment registered at origin counter.",
  ],
  PICKED_UP: [
    "Shipment has been picked up from the sender.",
    "Courier executive collected the parcel and sealed it for dispatch.",
  ],
  IN_TRANSIT: [
    "Shipment is in transit toward the destination hub.",
    "Parcel departed sorting facility on scheduled line-haul.",
  ],
  ARRIVED_AT_HUB: [
    "Shipment has arrived at the distribution hub.",
    "Parcel received and scanned at regional sorting centre.",
  ],
  OUT_FOR_DELIVERY: [
    "Shipment is out for delivery.",
    "Assigned to local delivery executive for final-mile handover.",
  ],
  DELIVERED: [
    "Shipment has been successfully delivered.",
    "Parcel delivered and received at destination address.",
  ],
  DELIVERY_FAILED: [
    "Delivery attempt unsuccessful; recipient unavailable.",
    "Delivery deferred due to address or access issue; re-attempt scheduled.",
  ],
  RETURNED: [
    "Shipment is being returned to sender.",
    "Consignment returned to origin hub after failed delivery attempts.",
  ],
  ON_HOLD: [
    "Shipment placed temporarily on hold for operational verification.",
    "Consignment held at regional facility awaiting clearance or instructions.",
  ],
  CANCELLED: [
    "Shipment booking cancelled prior to dispatch.",
    "Consignment cancelled as requested.",
  ],
};

export interface AdminTrackingHistoryEntry {
  id: string;
  shipmentId?: string;
  previousStatus?: ShipmentStatus | null;
  status: ShipmentStatus;
  location: string;
  eventDate: string;
  eventTime: string;
  eventTimestamp: string;
  description: string;
  internalRemarks?: string | null;
  eventType: TrackingEventType;
  correctionReason?: string | null;
  updatedByAdminId?: string | null;
  updatedByAdmin?: {
    id: string;
    name: string;
    email: string;
  } | null;
  createdAt: string;
}

export interface GlobalTrackingHistoryItem extends AdminTrackingHistoryEntry {
  shipmentId: string;
  shipment: {
    id: string;
    trackingNumber: string;
    currentStatus: ShipmentStatus;
    origin: string;
    destination: string;
  };
}

export interface AdminShipmentItem {
  id: string;
  trackingNumber: string;
  senderName: string;
  receiverName: string;
  origin: string;
  destination: string;
  shipmentType: string;
  currentStatus: ShipmentStatus;
  currentLocation?: string | null;
  version: number;
  bookingDate: string;
  expectedDeliveryDate?: string | null;
  isArchived?: boolean;
  updatedAt: string;
}

export interface AdminShipmentDetail extends AdminShipmentItem {
  senderPhone?: string | null;
  senderEmail?: string | null;
  senderAddress?: string | null;
  senderCity?: string | null;
  senderState?: string | null;
  senderPincode?: string | null;
  receiverPhone?: string | null;
  receiverEmail?: string | null;
  receiverAddress?: string | null;
  receiverCity?: string | null;
  receiverState?: string | null;
  receiverPincode?: string | null;
  parcelDescription?: string | null;
  packageCount: number;
  weight?: number | null;
  dimensions?: string | null;
  declaredValue?: number | null;
  deliveredAt?: string | null;
  specialInstructions?: string | null;
  internalNotes?: string | null;
  archivedAt?: string | null;
  createdById?: string | null;
  createdAt: string;
  createdBy?: {
    id: string;
    name: string;
    email: string;
  } | null;
  trackingHistory: AdminTrackingHistoryEntry[];
}

export interface CreateShipmentPayload {
  senderName: string;
  senderPhone: string;
  senderEmail?: string;
  senderAddress: string;
  senderCity: string;
  senderState: string;
  senderPincode: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail?: string;
  receiverAddress: string;
  receiverCity: string;
  receiverState: string;
  receiverPincode: string;
  shipmentType: string;
  parcelDescription: string;
  packageCount: number;
  weight: number;
  dimensions?: string;
  declaredValue?: number;
  origin: string;
  destination: string;
  bookingDate?: string;
  expectedDeliveryDate?: string;
  specialInstructions?: string;
  internalNotes?: string;
}

export type UpdateShipmentPayload = Partial<CreateShipmentPayload>;

export interface UpdateShipmentStatusPayload {
  status: ShipmentStatus;
  location: string;
  description: string;
  internalRemarks?: string;
  expectedDeliveryDate?: string | null;
  clearExpectedDeliveryDate?: boolean;
  expectedVersion?: number;
  isCorrection?: boolean;
  correctionReason?: string;
  idempotencyKey?: string;
}

export interface UpdateShipmentStatusResult {
  shipment: AdminShipmentDetail;
  trackingEvent: AdminTrackingHistoryEntry;
  deduplicated: boolean;
}

export interface StatusBreakdownItem {
  status: ShipmentStatus;
  label: string;
  count: number;
}

export interface DashboardStats {
  totalShipments: number;
  bookedShipments: number;
  pickedUpShipments: number;
  inTransitShipments: number;
  arrivedAtHubShipments: number;
  outForDeliveryShipments: number;
  deliveredShipments: number;
  failedDeliveries: number;
  returnedShipments: number;
  onHoldShipments: number;
  cancelledShipments: number;
  statusBreakdown: StatusBreakdownItem[];
}

export interface RecentActivityItem {
  id: string;
  shipmentId: string;
  trackingNumber: string;
  previousStatus?: ShipmentStatus | null;
  status: ShipmentStatus;
  statusLabel: string;
  location: string;
  eventDate: string;
  eventTime: string;
  eventTimestamp: string;
  eventType: TrackingEventType;
  description: string;
  updatedByAdminName: string;
  summary: string;
}

export interface PaginatedShipmentsResponse {
  items: AdminShipmentItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginatedTrackingHistoryResponse {
  items: GlobalTrackingHistoryItem[];
  admins: Array<{ id: string; name: string; email: string }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
