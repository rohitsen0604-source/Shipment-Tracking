import type { ShipmentStatus } from "@prisma/client";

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
