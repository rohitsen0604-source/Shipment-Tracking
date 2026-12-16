import { ShipmentStatus } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import { SHIPMENT_STATUS_LABELS } from "../shipments/shipmentStatus";

const ensureDatabaseReady = (): void => {
  if (!env.databaseUrl) {
    throw new AppError(
      "Database connection is not configured yet. Set DATABASE_URL in backend/.env.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const getDashboardStats = async () => {
  ensureDatabaseReady();

  try {
    const grouped = await prisma.shipment.groupBy({
      by: ["currentStatus"],
      where: { isArchived: false },
      _count: { _all: true },
    });

    const countMap = new Map<ShipmentStatus, number>();
    let totalShipments = 0;

    for (const row of grouped) {
      const count = row._count._all;
      countMap.set(row.currentStatus, count);
      totalShipments += count;
    }

    const statusBreakdown = (
      Object.keys(SHIPMENT_STATUS_LABELS) as ShipmentStatus[]
    ).map((status) => ({
      status,
      label: SHIPMENT_STATUS_LABELS[status],
      count: countMap.get(status) ?? 0,
    }));

    return {
      totalShipments,
      bookedShipments: countMap.get(ShipmentStatus.BOOKED) ?? 0,
      pickedUpShipments: countMap.get(ShipmentStatus.PICKED_UP) ?? 0,
      inTransitShipments: countMap.get(ShipmentStatus.IN_TRANSIT) ?? 0,
      arrivedAtHubShipments: countMap.get(ShipmentStatus.ARRIVED_AT_HUB) ?? 0,
      outForDeliveryShipments:
        countMap.get(ShipmentStatus.OUT_FOR_DELIVERY) ?? 0,
      deliveredShipments: countMap.get(ShipmentStatus.DELIVERED) ?? 0,
      failedDeliveries: countMap.get(ShipmentStatus.DELIVERY_FAILED) ?? 0,
      returnedShipments: countMap.get(ShipmentStatus.RETURNED) ?? 0,
      onHoldShipments: countMap.get(ShipmentStatus.ON_HOLD) ?? 0,
      cancelledShipments: countMap.get(ShipmentStatus.CANCELLED) ?? 0,
      statusBreakdown,
    };
  } catch {
    throw new AppError(
      "Unable to compute dashboard statistics from PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const getRecentShipments = async (rawLimit?: number) => {
  ensureDatabaseReady();

  const limit =
    rawLimit && Number.isInteger(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, 25)
      : 8;

  try {
    return await prisma.shipment.findMany({
      where: { isArchived: false },
      orderBy: { updatedAt: "desc" },
      take: limit,
      select: {
        id: true,
        trackingNumber: true,
        senderName: true,
        receiverName: true,
        origin: true,
        destination: true,
        shipmentType: true,
        currentStatus: true,
        currentLocation: true,
        version: true,
        bookingDate: true,
        expectedDeliveryDate: true,
        updatedAt: true,
      },
    });
  } catch {
    throw new AppError(
      "Unable to load recent shipments from PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const getRecentActivity = async (rawLimit?: number) => {
  ensureDatabaseReady();

  const limit =
    rawLimit && Number.isInteger(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, 20)
      : 8;

  try {
    const events = await prisma.trackingHistory.findMany({
      where: {
        shipment: { isArchived: false },
      },
      orderBy: [
        { eventTimestamp: "desc" },
        { createdAt: "desc" },
        { id: "desc" },
      ],
      take: limit,
      select: {
        id: true,
        shipmentId: true,
        previousStatus: true,
        status: true,
        location: true,
        eventDate: true,
        eventTime: true,
        eventTimestamp: true,
        eventType: true,
        description: true,
        shipment: {
          select: {
            trackingNumber: true,
          },
        },
        updatedByAdmin: {
          select: {
            name: true,
          },
        },
      },
    });

    return events.map((ev) => ({
      id: ev.id,
      shipmentId: ev.shipmentId,
      trackingNumber: ev.shipment.trackingNumber,
      previousStatus: ev.previousStatus,
      status: ev.status,
      statusLabel: SHIPMENT_STATUS_LABELS[ev.status],
      location: ev.location,
      eventDate: ev.eventDate,
      eventTime: ev.eventTime,
      eventTimestamp: ev.eventTimestamp,
      eventType: ev.eventType,
      description: ev.description,
      updatedByAdminName: ev.updatedByAdmin?.name ?? "System",
      summary: `Shipment ${ev.shipment.trackingNumber} updated to ${SHIPMENT_STATUS_LABELS[ev.status]} at ${ev.location}.`,
    }));
  } catch {
    throw new AppError(
      "Unable to load recent tracking activity from PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};
