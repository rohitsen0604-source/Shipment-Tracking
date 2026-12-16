import { ShipmentStatus } from "@prisma/client";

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
  ShipmentStatus.DELIVERED,
  ShipmentStatus.RETURNED,
  ShipmentStatus.CANCELLED,
]);

export const REPEATABLE_HUB_STATUSES = new Set<ShipmentStatus>([
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.ARRIVED_AT_HUB,
]);

export const ALLOWED_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  [ShipmentStatus.BOOKED]: [
    ShipmentStatus.PICKED_UP,
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.ARRIVED_AT_HUB,
    ShipmentStatus.OUT_FOR_DELIVERY,
    ShipmentStatus.DELIVERED,
    ShipmentStatus.ON_HOLD,
    ShipmentStatus.CANCELLED,
  ],
  [ShipmentStatus.PICKED_UP]: [
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.ARRIVED_AT_HUB,
    ShipmentStatus.OUT_FOR_DELIVERY,
    ShipmentStatus.DELIVERED,
    ShipmentStatus.ON_HOLD,
    ShipmentStatus.CANCELLED,
  ],
  [ShipmentStatus.IN_TRANSIT]: [
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.ARRIVED_AT_HUB,
    ShipmentStatus.OUT_FOR_DELIVERY,
    ShipmentStatus.DELIVERED,
    ShipmentStatus.ON_HOLD,
    ShipmentStatus.DELIVERY_FAILED,
    ShipmentStatus.RETURNED,
  ],
  [ShipmentStatus.ARRIVED_AT_HUB]: [
    ShipmentStatus.ARRIVED_AT_HUB,
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.OUT_FOR_DELIVERY,
    ShipmentStatus.DELIVERED,
    ShipmentStatus.ON_HOLD,
    ShipmentStatus.DELIVERY_FAILED,
    ShipmentStatus.RETURNED,
  ],
  [ShipmentStatus.OUT_FOR_DELIVERY]: [
    ShipmentStatus.DELIVERED,
    ShipmentStatus.DELIVERY_FAILED,
    ShipmentStatus.ON_HOLD,
    ShipmentStatus.ARRIVED_AT_HUB,
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.RETURNED,
  ],
  [ShipmentStatus.ON_HOLD]: [
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.ARRIVED_AT_HUB,
    ShipmentStatus.OUT_FOR_DELIVERY,
    ShipmentStatus.DELIVERED,
    ShipmentStatus.RETURNED,
    ShipmentStatus.CANCELLED,
  ],
  [ShipmentStatus.DELIVERY_FAILED]: [
    ShipmentStatus.OUT_FOR_DELIVERY,
    ShipmentStatus.ARRIVED_AT_HUB,
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.ON_HOLD,
    ShipmentStatus.RETURNED,
    ShipmentStatus.DELIVERED,
  ],
  [ShipmentStatus.DELIVERED]: [],
  [ShipmentStatus.RETURNED]: [],
  [ShipmentStatus.CANCELLED]: [],
};

export const isTerminalStatus = (status: ShipmentStatus): boolean =>
  TERMINAL_STATUSES.has(status);

export const canTransitionStatus = (
  fromStatus: ShipmentStatus,
  toStatus: ShipmentStatus,
  isCorrection = false
): boolean => {
  if (isTerminalStatus(fromStatus)) {
    return isCorrection && fromStatus !== toStatus;
  }
  return ALLOWED_TRANSITIONS[fromStatus].includes(toStatus);
};
