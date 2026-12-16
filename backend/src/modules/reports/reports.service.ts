import { Prisma, ShipmentStatus } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import { buildCsvDocument } from "../../utils/csv";
import {
  formatIstDate,
  formatIstDateTime,
  istDateEndUtc,
  istDateStartUtc,
} from "../../utils/istTime";
import { SHIPMENT_STATUS_LABELS } from "../shipments/shipmentStatus";
import type {
  DeliveryPerformanceResponse,
  ReportSummaryMetrics,
  ShipmentVolumePoint,
  ShipmentVolumeResponse,
  StatusDistributionItem,
  TopDestinationItem,
} from "./reports.types";
import type { ReportsFilterQuery } from "./reports.validation";

const MAX_EXPORT_ROWS = 10000;

const PENDING_STATUSES: ShipmentStatus[] = [
  ShipmentStatus.BOOKED,
  ShipmentStatus.PICKED_UP,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.ARRIVED_AT_HUB,
  ShipmentStatus.OUT_FOR_DELIVERY,
  ShipmentStatus.DELIVERY_FAILED,
  ShipmentStatus.ON_HOLD,
];

const ALL_STATUSES_ORDER: ShipmentStatus[] = [
  ShipmentStatus.BOOKED,
  ShipmentStatus.PICKED_UP,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.ARRIVED_AT_HUB,
  ShipmentStatus.OUT_FOR_DELIVERY,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERY_FAILED,
  ShipmentStatus.RETURNED,
  ShipmentStatus.ON_HOLD,
  ShipmentStatus.CANCELLED,
];

const ensureDatabaseReady = (): void => {
  if (!env.databaseUrl) {
    throw new AppError(
      "Database connection is not configured yet. Set DATABASE_URL in backend/.env.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const buildReportShipmentWhere = (
  filters: ReportsFilterQuery
): Prisma.ShipmentWhereInput => {
  const where: Prisma.ShipmentWhereInput = {
    isArchived: false,
  };

  if (filters.status === "PENDING") {
    where.currentStatus = { in: PENDING_STATUSES };
  } else if (filters.status) {
    where.currentStatus = filters.status;
  }

  if (filters.origin) {
    where.origin = { contains: filters.origin, mode: "insensitive" };
  }

  if (filters.destination) {
    where.destination = { contains: filters.destination, mode: "insensitive" };
  }

  if (filters.shipmentType) {
    where.shipmentType = {
      equals: filters.shipmentType,
      mode: "insensitive",
    };
  }

  if (filters.startDate || filters.endDate) {
    where.bookingDate = {
      ...(filters.startDate ? { gte: istDateStartUtc(filters.startDate) } : {}),
      ...(filters.endDate ? { lte: istDateEndUtc(filters.endDate) } : {}),
    };
  }

  if (filters.search) {
    const term = filters.search;
    where.OR = [
      { trackingNumber: { contains: term, mode: "insensitive" } },
      { senderName: { contains: term, mode: "insensitive" } },
      { receiverName: { contains: term, mode: "insensitive" } },
      { origin: { contains: term, mode: "insensitive" } },
      { destination: { contains: term, mode: "insensitive" } },
    ];
  }

  return where;
};

const getStatusCountsMap = async (
  where: Prisma.ShipmentWhereInput
): Promise<Record<ShipmentStatus, number>> => {
  const grouped = await prisma.shipment.groupBy({
    by: ["currentStatus"],
    where,
    _count: { _all: true },
  });

  const counts = Object.fromEntries(
    ALL_STATUSES_ORDER.map((status) => [status, 0])
  ) as Record<ShipmentStatus, number>;

  for (const row of grouped) {
    counts[row.currentStatus] = row._count._all;
  }

  return counts;
};

export const getReportsSummary = async (
  filters: ReportsFilterQuery
): Promise<ReportSummaryMetrics> => {
  ensureDatabaseReady();
  const where = buildReportShipmentWhere(filters);
  const todayIst = formatIstDate(new Date());

  const [counts, deliveredTimestamps, deliveredTodayCount] = await Promise.all([
    getStatusCountsMap(where),
    prisma.shipment.findMany({
      where: {
        ...where,
        currentStatus: ShipmentStatus.DELIVERED,
        deliveredAt: { not: null },
      },
      select: {
        bookingDate: true,
        deliveredAt: true,
        expectedDeliveryDate: true,
      },
    }),
    prisma.shipment.count({
      where: {
        ...where,
        currentStatus: ShipmentStatus.DELIVERED,
        deliveredAt: {
          gte: istDateStartUtc(todayIst),
          lte: istDateEndUtc(todayIst),
        },
      },
    }),
  ]);

  const totalShipments = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const deliveredShipments = counts[ShipmentStatus.DELIVERED];
  const pendingShipments = PENDING_STATUSES.reduce(
    (sum, status) => sum + counts[status],
    0
  );

  let totalDurationHours = 0;
  let durationSampleSize = 0;
  let onTimeEligibleCount = 0;
  let onTimeDeliveredCount = 0;

  for (const row of deliveredTimestamps) {
    if (!row.deliveredAt) continue;

    const diffMs = row.deliveredAt.getTime() - row.bookingDate.getTime();
    if (diffMs >= 0) {
      totalDurationHours += diffMs / (1000 * 60 * 60);
      durationSampleSize += 1;
    }

    if (row.expectedDeliveryDate) {
      onTimeEligibleCount += 1;
      const expectedDeadline = istDateEndUtc(
        formatIstDate(row.expectedDeliveryDate)
      );
      if (row.deliveredAt.getTime() <= expectedDeadline.getTime()) {
        onTimeDeliveredCount += 1;
      }
    }
  }

  return {
    totalShipments,
    bookedShipments: counts[ShipmentStatus.BOOKED],
    pickedUpShipments: counts[ShipmentStatus.PICKED_UP],
    inTransitShipments:
      counts[ShipmentStatus.IN_TRANSIT] + counts[ShipmentStatus.ARRIVED_AT_HUB],
    arrivedAtHubShipments: counts[ShipmentStatus.ARRIVED_AT_HUB],
    outForDeliveryShipments: counts[ShipmentStatus.OUT_FOR_DELIVERY],
    deliveredShipments,
    failedDeliveries: counts[ShipmentStatus.DELIVERY_FAILED],
    returnedShipments: counts[ShipmentStatus.RETURNED],
    onHoldShipments: counts[ShipmentStatus.ON_HOLD],
    cancelledShipments: counts[ShipmentStatus.CANCELLED],
    pendingShipments,
    deliveredToday: deliveredTodayCount,
    deliverySuccessRate:
      totalShipments > 0
        ? Number(((deliveredShipments / totalShipments) * 100).toFixed(1))
        : null,
    deliverySuccessDefinition:
      "Delivered share of all shipments matching the active report filters.",
    averageDeliveryHours:
      durationSampleSize > 0
        ? Number((totalDurationHours / durationSampleSize).toFixed(1))
        : null,
    averageDeliverySampleSize: durationSampleSize,
    onTimeDeliveryRate:
      onTimeEligibleCount > 0
        ? Number(
            ((onTimeDeliveredCount / onTimeEligibleCount) * 100).toFixed(1)
          )
        : null,
    onTimeSampleSize: onTimeEligibleCount,
    metricNotes: {
      timezone: "Asia/Kolkata (IST)",
      dateFilterField: "bookingDate",
      deliveredTodayNote: `Shipments with current status DELIVERED whose deliveredAt falls on ${todayIst} (IST) within matching filters.`,
    },
  };
};

const determineVolumeGrouping = (
  filters: ReportsFilterQuery
): "day" | "week" | "month" => {
  if (filters.groupBy !== "auto") {
    return filters.groupBy;
  }

  if (filters.startDate && filters.endDate) {
    const startMs = istDateStartUtc(filters.startDate).getTime();
    const endMs = istDateEndUtc(filters.endDate).getTime();
    const days = Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24));
    if (days <= 35) return "day";
    if (days <= 180) return "week";
    return "month";
  }

  return "day";
};

const buildRawWhereSql = (filters: ReportsFilterQuery): Prisma.Sql => {
  const conditions: Prisma.Sql[] = [Prisma.sql`"isArchived" = false`];

  if (filters.status === "PENDING") {
    conditions.push(
      Prisma.sql`"currentStatus"::text IN (${Prisma.join(PENDING_STATUSES)})`
    );
  } else if (filters.status) {
    conditions.push(Prisma.sql`"currentStatus"::text = ${filters.status}`);
  }

  if (filters.origin) {
    const pattern = `%${filters.origin}%`;
    conditions.push(Prisma.sql`origin ILIKE ${pattern}`);
  }

  if (filters.destination) {
    const pattern = `%${filters.destination}%`;
    conditions.push(Prisma.sql`destination ILIKE ${pattern}`);
  }

  if (filters.shipmentType) {
    conditions.push(
      Prisma.sql`LOWER("shipmentType") = LOWER(${filters.shipmentType})`
    );
  }

  if (filters.startDate) {
    conditions.push(
      Prisma.sql`"bookingDate" >= ${istDateStartUtc(filters.startDate)}`
    );
  }

  if (filters.endDate) {
    conditions.push(
      Prisma.sql`"bookingDate" <= ${istDateEndUtc(filters.endDate)}`
    );
  }

  if (filters.search) {
    const pattern = `%${filters.search}%`;
    conditions.push(
      Prisma.sql`("trackingNumber" ILIKE ${pattern} OR "senderName" ILIKE ${pattern} OR "receiverName" ILIKE ${pattern} OR origin ILIKE ${pattern} OR destination ILIKE ${pattern})`
    );
  }

  return Prisma.join(conditions, " AND ");
};

export const getShipmentVolumeSeries = async (
  filters: ReportsFilterQuery
): Promise<ShipmentVolumeResponse> => {
  ensureDatabaseReady();

  const grouping = determineVolumeGrouping(filters);
  const whereSql = buildRawWhereSql(filters);

  const truncUnit =
    grouping === "day"
      ? Prisma.sql`'day'`
      : grouping === "week"
        ? Prisma.sql`'week'`
        : Prisma.sql`'month'`;

  const formatPattern =
    grouping === "month" ? Prisma.sql`'YYYY-MM'` : Prisma.sql`'YYYY-MM-DD'`;

  const rows = await prisma.$queryRaw<
    Array<{
      bucket: string;
      total_shipments: bigint;
      delivered_shipments: bigint;
    }>
  >(Prisma.sql`
    SELECT
      TO_CHAR(DATE_TRUNC(${truncUnit}, "bookingDate" AT TIME ZONE 'Asia/Kolkata'), ${formatPattern}) AS bucket,
      COUNT(*)::bigint AS total_shipments,
      COUNT(*) FILTER (WHERE "currentStatus" = 'DELIVERED')::bigint AS delivered_shipments
    FROM shipments
    WHERE ${whereSql}
    GROUP BY 1
    ORDER BY 1 ASC
  `);

  const series: ShipmentVolumePoint[] = rows.map((row) => ({
    bucket: row.bucket,
    label:
      grouping === "week"
        ? `Wk ${row.bucket}`
        : row.bucket,
    totalShipments: Number(row.total_shipments),
    deliveredShipments: Number(row.delivered_shipments),
  }));

  return {
    grouping,
    series,
  };
};

export const getStatusDistribution = async (
  filters: ReportsFilterQuery
): Promise<StatusDistributionItem[]> => {
  ensureDatabaseReady();
  const where = buildReportShipmentWhere(filters);
  const counts = await getStatusCountsMap(where);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return ALL_STATUSES_ORDER.map((status) => {
    const count = counts[status];
    return {
      status,
      label: SHIPMENT_STATUS_LABELS[status],
      count,
      percentage: total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0,
    };
  });
};

export const getDeliveryPerformance = async (
  filters: ReportsFilterQuery
): Promise<DeliveryPerformanceResponse> => {
  ensureDatabaseReady();
  const where = buildReportShipmentWhere(filters);

  const [counts, eventGroups] = await Promise.all([
    getStatusCountsMap(where),
    prisma.trackingHistory.groupBy({
      by: ["status"],
      where: {
        shipment: where,
        status: {
          in: [
            ShipmentStatus.DELIVERED,
            ShipmentStatus.DELIVERY_FAILED,
            ShipmentStatus.RETURNED,
          ],
        },
      },
      _count: { _all: true },
    }),
  ]);

  const pending = PENDING_STATUSES.reduce((sum, st) => sum + counts[st], 0);

  const eventMap: Record<string, number> = {};
  for (const g of eventGroups) {
    eventMap[g.status] = g._count._all;
  }

  return {
    shipmentOutcomes: {
      delivered: counts[ShipmentStatus.DELIVERED],
      deliveryFailed: counts[ShipmentStatus.DELIVERY_FAILED],
      returned: counts[ShipmentStatus.RETURNED],
      pending,
      cancelled: counts[ShipmentStatus.CANCELLED],
    },
    trackingEvents: {
      deliveredEvents: eventMap[ShipmentStatus.DELIVERED] ?? 0,
      deliveryFailedEvents: eventMap[ShipmentStatus.DELIVERY_FAILED] ?? 0,
      returnedEvents: eventMap[ShipmentStatus.RETURNED] ?? 0,
    },
    clarification:
      "Shipment outcomes count each unique matching shipment by its current status; tracking event counts reflect historical status log entries and may include multiple failed attempt events for the same shipment.",
  };
};

export const getTopDestinations = async (
  filters: ReportsFilterQuery
): Promise<TopDestinationItem[]> => {
  ensureDatabaseReady();
  const where = buildReportShipmentWhere(filters);

  const rows = await prisma.shipment.groupBy({
    by: ["destination", "currentStatus"],
    where,
    _count: { _all: true },
  });

  const byDest = new Map<string, TopDestinationItem>();
  const pendingSet = new Set(PENDING_STATUSES);

  for (const row of rows) {
    const key = row.destination.trim();
    const existing = byDest.get(key) ?? {
      destination: key,
      shipmentCount: 0,
      deliveredCount: 0,
      pendingCount: 0,
    };

    const count = row._count._all;
    existing.shipmentCount += count;
    if (row.currentStatus === ShipmentStatus.DELIVERED) {
      existing.deliveredCount += count;
    } else if (pendingSet.has(row.currentStatus)) {
      existing.pendingCount += count;
    }

    byDest.set(key, existing);
  }

  return Array.from(byDest.values())
    .sort((a, b) => b.shipmentCount - a.shipmentCount)
    .slice(0, 8);
};

export const listReportShipments = async (filters: ReportsFilterQuery) => {
  ensureDatabaseReady();
  const where = buildReportShipmentWhere(filters);
  const skip = (filters.page - 1) * filters.limit;
  const orderBy: Prisma.ShipmentOrderByWithRelationInput = {
    [filters.sortBy]: filters.sortOrder,
  };

  const [total, items, distinctTypes] = await Promise.all([
    prisma.shipment.count({ where }),
    prisma.shipment.findMany({
      where,
      orderBy: [orderBy, { createdAt: "desc" }],
      skip,
      take: filters.limit,
      select: {
        id: true,
        trackingNumber: true,
        senderName: true,
        receiverName: true,
        origin: true,
        destination: true,
        shipmentType: true,
        packageCount: true,
        weight: true,
        currentStatus: true,
        bookingDate: true,
        expectedDeliveryDate: true,
        deliveredAt: true,
        updatedAt: true,
      },
    }),
    prisma.shipment.findMany({
      where: { isArchived: false },
      distinct: ["shipmentType"],
      select: { shipmentType: true },
      orderBy: { shipmentType: "asc" },
    }),
  ]);

  return {
    items: items.map((item) => ({
      ...item,
      weight: Number(item.weight),
    })),
    availableShipmentTypes: distinctTypes.map((t) => t.shipmentType),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.limit)),
    },
  };
};

export const exportReportShipmentsCsv = async (
  filters: ReportsFilterQuery
): Promise<{
  buffer: Buffer;
  filename: string;
  rowCount: number;
}> => {
  ensureDatabaseReady();
  const where = buildReportShipmentWhere(filters);
  const orderBy: Prisma.ShipmentOrderByWithRelationInput = {
    [filters.sortBy]: filters.sortOrder,
  };

  const rows = await prisma.shipment.findMany({
    where,
    orderBy: [orderBy, { createdAt: "desc" }],
    skip:
      filters.scope === "page"
        ? (filters.page - 1) * filters.limit
        : undefined,
    take: filters.scope === "page" ? filters.limit : MAX_EXPORT_ROWS,
    select: {
      trackingNumber: true,
      senderName: true,
      receiverName: true,
      origin: true,
      destination: true,
      shipmentType: true,
      packageCount: true,
      weight: true,
      currentStatus: true,
      bookingDate: true,
      expectedDeliveryDate: true,
      deliveredAt: true,
      updatedAt: true,
    },
  });

  const headers = [
    "Tracking Number",
    "Sender Name",
    "Receiver Name",
    "Origin",
    "Destination",
    "Shipment Type",
    "Package Count",
    "Weight (kg)",
    "Current Status",
    "Booking Date (IST)",
    "Expected Delivery Date (IST)",
    "Delivered Date (IST)",
    "Last Updated (IST)",
  ];

  const csvRows = rows.map((row) => [
    row.trackingNumber,
    row.senderName,
    row.receiverName,
    row.origin,
    row.destination,
    row.shipmentType,
    row.packageCount,
    Number(row.weight),
    SHIPMENT_STATUS_LABELS[row.currentStatus] ?? row.currentStatus,
    formatIstDateTime(row.bookingDate),
    row.expectedDeliveryDate ? formatIstDate(row.expectedDeliveryDate) : "",
    row.deliveredAt ? formatIstDateTime(row.deliveredAt) : "",
    formatIstDateTime(row.updatedAt),
  ]);

  const buffer = buildCsvDocument(headers, csvRows);
  const todayIst = formatIstDate(new Date());
  const filename = `shipment-report-${todayIst}.csv`;

  return {
    buffer,
    filename,
    rowCount: rows.length,
  };
};
