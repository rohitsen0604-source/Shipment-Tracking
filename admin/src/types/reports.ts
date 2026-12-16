import type { ShipmentStatus } from "./shipment";

export interface ReportFilterParams {
  startDate?: string;
  endDate?: string;
  status?: ShipmentStatus | "PENDING" | "ALL";
  origin?: string;
  destination?: string;
  shipmentType?: string;
  search?: string;
  groupBy?: "auto" | "day" | "week" | "month";
  sortBy?:
    | "bookingDate"
    | "updatedAt"
    | "expectedDeliveryDate"
    | "deliveredAt"
    | "trackingNumber"
    | "currentStatus"
    | "origin"
    | "destination";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
  scope?: "all" | "page";
}

export interface ReportSummaryMetrics {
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
  pendingShipments: number;
  deliveredToday: number;
  deliverySuccessRate: number | null;
  deliverySuccessDefinition: string;
  averageDeliveryHours: number | null;
  averageDeliverySampleSize: number;
  onTimeDeliveryRate: number | null;
  onTimeSampleSize: number;
  metricNotes: {
    timezone: string;
    dateFilterField: string;
    deliveredTodayNote: string;
  };
}

export interface ShipmentVolumePoint {
  bucket: string;
  label: string;
  totalShipments: number;
  deliveredShipments: number;
}

export interface ShipmentVolumeResponse {
  grouping: "day" | "week" | "month";
  series: ShipmentVolumePoint[];
}

export interface StatusDistributionItem {
  status: ShipmentStatus;
  label: string;
  count: number;
  percentage: number;
}

export interface DeliveryPerformanceResponse {
  shipmentOutcomes: {
    delivered: number;
    deliveryFailed: number;
    returned: number;
    pending: number;
    cancelled: number;
  };
  trackingEvents: {
    deliveredEvents: number;
    deliveryFailedEvents: number;
    returnedEvents: number;
  };
  clarification: string;
}

export interface TopDestinationItem {
  destination: string;
  shipmentCount: number;
  deliveredCount: number;
  pendingCount: number;
}

export interface ReportShipmentRow {
  id: string;
  trackingNumber: string;
  senderName: string;
  receiverName: string;
  origin: string;
  destination: string;
  shipmentType: string;
  packageCount: number;
  weight: number;
  currentStatus: ShipmentStatus;
  bookingDate: string;
  expectedDeliveryDate: string | null;
  deliveredAt: string | null;
  updatedAt: string;
}

export interface ReportShipmentsResponse {
  items: ReportShipmentRow[];
  availableShipmentTypes: string[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
