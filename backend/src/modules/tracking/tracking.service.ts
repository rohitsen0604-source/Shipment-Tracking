import { Prisma } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import { buildCsvDocument } from "../../utils/csv";
import { formatIstDate } from "../../utils/istTime";
import { SHIPMENT_STATUS_LABELS } from "../shipments/shipmentStatus";
import { shipmentIdParamSchema } from "../shipments/shipments.validation";
import type { ListTrackingHistoryQuery } from "./tracking.validation";

const ensureDatabaseReady = (): void => {
  if (!env.databaseUrl) {
    throw new AppError(
      "Database connection is not configured yet. Set DATABASE_URL in backend/.env.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

const buildTrackingHistoryWhere = (
  query: ListTrackingHistoryQuery
): Prisma.TrackingHistoryWhereInput => {
  const where: Prisma.TrackingHistoryWhereInput = {
    shipment: { isArchived: false },
  };

  if (query.status) {
    where.status = query.status;
  }

  if (query.location) {
    where.location = { contains: query.location, mode: "insensitive" };
  }

  if (query.adminId) {
    where.updatedByAdminId = query.adminId;
  }

  if (query.startDate || query.endDate) {
    where.eventDate = {
      ...(query.startDate ? { gte: query.startDate } : {}),
      ...(query.endDate ? { lte: query.endDate } : {}),
    };
  }

  if (query.search) {
    const term = query.search;
    where.OR = [
      {
        shipment: {
          trackingNumber: { contains: term, mode: "insensitive" },
        },
      },
      { location: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
    ];
  }

  return where;
};

export const listGlobalTrackingHistory = async (
  query: ListTrackingHistoryQuery
) => {
  ensureDatabaseReady();

  const where = buildTrackingHistoryWhere(query);

  const skip = (query.page - 1) * query.limit;
  const orderDirection = query.sortOrder;

  try {
    const [total, items, admins] = await Promise.all([
      prisma.trackingHistory.count({ where }),
      prisma.trackingHistory.findMany({
        where,
        orderBy: [
          { eventTimestamp: orderDirection },
          { createdAt: orderDirection },
          { id: orderDirection },
        ],
        skip,
        take: query.limit,
        select: {
          id: true,
          shipmentId: true,
          previousStatus: true,
          status: true,
          location: true,
          eventDate: true,
          eventTime: true,
          eventTimestamp: true,
          description: true,
          internalRemarks: true,
          eventType: true,
          correctionReason: true,
          updatedByAdminId: true,
          createdAt: true,
          shipment: {
            select: {
              id: true,
              trackingNumber: true,
              currentStatus: true,
              origin: true,
              destination: true,
            },
          },
          updatedByAdmin: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.admin.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
        },
      }),
    ]);

    return {
      items,
      admins,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  } catch {
    throw new AppError(
      "Unable to load tracking history from PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const exportTrackingHistoryCsv = async (
  query: ListTrackingHistoryQuery
): Promise<{ buffer: Buffer; filename: string }> => {
  ensureDatabaseReady();

  const where = buildTrackingHistoryWhere(query);
  const orderDirection = query.sortOrder;

  const rows = await prisma.trackingHistory.findMany({
    where,
    orderBy: [
      { eventTimestamp: orderDirection },
      { createdAt: orderDirection },
      { id: orderDirection },
    ],
    skip:
      query.scope === "page"
        ? (query.page - 1) * query.limit
        : undefined,
    take: query.scope === "page" ? query.limit : 10000,
    select: {
      previousStatus: true,
      status: true,
      location: true,
      description: true,
      eventDate: true,
      eventTime: true,
      eventType: true,
      shipment: {
        select: {
          trackingNumber: true,
          origin: true,
          destination: true,
        },
      },
      updatedByAdmin: {
        select: {
          name: true,
        },
      },
    },
  });

  const headers = [
    "Tracking Number",
    "Origin",
    "Destination",
    "Previous Status",
    "Updated Status",
    "Event Type",
    "Location",
    "Public Description",
    "Updated By",
    "Event Date (IST)",
    "Event Time (IST)",
  ];

  const csvRows = rows.map((row) => [
    row.shipment.trackingNumber,
    row.shipment.origin,
    row.shipment.destination,
    row.previousStatus
      ? (SHIPMENT_STATUS_LABELS[row.previousStatus] ?? row.previousStatus)
      : "Initial",
    SHIPMENT_STATUS_LABELS[row.status] ?? row.status,
    row.eventType,
    row.location,
    row.description,
    row.updatedByAdmin?.name ?? "System",
    row.eventDate,
    row.eventTime,
  ]);

  const buffer = buildCsvDocument(headers, csvRows);
  const todayIst = formatIstDate(new Date());
  return {
    buffer,
    filename: `tracking-history-${todayIst}.csv`,
  };
};

export const getShipmentHistoryById = async (rawShipmentId: string) => {
  const parsed = shipmentIdParamSchema.safeParse(rawShipmentId);
  if (!parsed.success) {
    throw new AppError("Invalid shipment ID.", 400, "INVALID_SHIPMENT_ID");
  }

  ensureDatabaseReady();

  try {
    const shipment = await prisma.shipment.findUnique({
      where: { id: parsed.data },
      select: {
        id: true,
        trackingNumber: true,
        currentStatus: true,
        currentLocation: true,
        origin: true,
        destination: true,
        trackingHistory: {
          orderBy: [
            { eventTimestamp: "asc" },
            { createdAt: "asc" },
            { id: "asc" },
          ],
          select: {
            id: true,
            shipmentId: true,
            previousStatus: true,
            status: true,
            location: true,
            eventDate: true,
            eventTime: true,
            eventTimestamp: true,
            description: true,
            internalRemarks: true,
            eventType: true,
            correctionReason: true,
            updatedByAdminId: true,
            updatedByAdmin: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            createdAt: true,
          },
        },
      },
    });

    if (!shipment) {
      throw new AppError("Shipment record not found.", 404, "SHIPMENT_NOT_FOUND");
    }

    return shipment;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      "Unable to load shipment tracking history from PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};
