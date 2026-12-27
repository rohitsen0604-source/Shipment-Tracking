import { Prisma, ShipmentStatus, TrackingEventType } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import { formatIstDate, formatIstTime } from "../../utils/istTime";
import { generateTrackingNumber } from "../../utils/trackingId";
import { ensureCompanySettingsRecord } from "../settings/settings.service";
import {
  canTransitionStatus,
  isTerminalStatus,
  REPEATABLE_HUB_STATUSES,
} from "./shipmentStatus";
import {
  type CreateShipmentInput,
  type ListShipmentsQuery,
  type UpdateShipmentInput,
  type UpdateShipmentStatusInput,
  shipmentIdParamSchema,
  trackingParamSchema,
} from "./shipments.validation";

const MAX_TRACKING_GENERATION_ATTEMPTS = 5;

const ADMIN_SHIPMENT_SELECT = {
  id: true,
  trackingNumber: true,
  senderName: true,
  senderPhone: true,
  senderEmail: true,
  senderAddress: true,
  senderCity: true,
  senderState: true,
  senderPincode: true,
  receiverName: true,
  receiverPhone: true,
  receiverEmail: true,
  receiverAddress: true,
  receiverCity: true,
  receiverState: true,
  receiverPincode: true,
  origin: true,
  destination: true,
  shipmentType: true,
  parcelDescription: true,
  packageCount: true,
  weight: true,
  dimensions: true,
  declaredValue: true,
  currentStatus: true,
  currentLocation: true,
  bookingDate: true,
  expectedDeliveryDate: true,
  deliveredAt: true,
  version: true,
  specialInstructions: true,
  internalNotes: true,
  isArchived: true,
  archivedAt: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  trackingHistory: {
    orderBy: [
      { eventTimestamp: "asc" as const },
      { createdAt: "asc" as const },
      { id: "asc" as const },
    ],
    select: {
      id: true,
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
} satisfies Prisma.ShipmentSelect;

const ensureDatabaseReady = (): void => {
  if (!env.databaseUrl) {
    throw new AppError(
      "Database connection is not configured yet. Set DATABASE_URL in backend/.env and run Prisma migrations.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const createShipment = async (
  input: CreateShipmentInput,
  adminId: string
) => {
  ensureDatabaseReady();

  const serverNow = new Date();
  const bookingDate = input.bookingDate
    ? new Date(input.bookingDate)
    : serverNow;
  const expectedDeliveryDate = input.expectedDeliveryDate
    ? new Date(input.expectedDeliveryDate)
    : null;

  const companySettings = await ensureCompanySettingsRecord();
  const configuredPrefix = companySettings.trackingPrefix || "TRK";

  for (
    let attempt = 1;
    attempt <= MAX_TRACKING_GENERATION_ATTEMPTS;
    attempt += 1
  ) {
    const trackingNumber = generateTrackingNumber(configuredPrefix);

    try {
      const created = await prisma.shipment.create({
        data: {
          trackingNumber,
          senderName: input.senderName,
          senderPhone: input.senderPhone,
          senderEmail: input.senderEmail ?? null,
          senderAddress: input.senderAddress,
          senderCity: input.senderCity,
          senderState: input.senderState,
          senderPincode: input.senderPincode,
          receiverName: input.receiverName,
          receiverPhone: input.receiverPhone,
          receiverEmail: input.receiverEmail ?? null,
          receiverAddress: input.receiverAddress,
          receiverCity: input.receiverCity,
          receiverState: input.receiverState,
          receiverPincode: input.receiverPincode,
          origin: input.origin,
          destination: input.destination,
          shipmentType: input.shipmentType,
          parcelDescription: input.parcelDescription,
          packageCount: input.packageCount,
          weight: input.weight,
          dimensions: input.dimensions ?? null,
          declaredValue:
            input.declaredValue !== undefined ? input.declaredValue : null,
          currentStatus: ShipmentStatus.BOOKED,
          currentLocation: input.origin,
          bookingDate,
          expectedDeliveryDate,
          version: 1,
          specialInstructions: input.specialInstructions ?? null,
          internalNotes: input.internalNotes ?? null,
          createdById: adminId,
          trackingHistory: {
            create: {
              previousStatus: null,
              status: ShipmentStatus.BOOKED,
              location: input.origin,
              eventDate: formatIstDate(serverNow),
              eventTime: formatIstTime(serverNow),
              eventTimestamp: serverNow,
              eventType: TrackingEventType.STATUS_UPDATE,
              description: "Shipment booked and tracking ID generated.",
              updatedByAdminId: adminId,
            },
          },
        },
        select: ADMIN_SHIPMENT_SELECT,
      });

      return created;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        if (attempt < MAX_TRACKING_GENERATION_ATTEMPTS) {
          continue;
        }
        throw new AppError(
          "Could not allocate a unique tracking number after multiple attempts. Please retry.",
          409,
          "TRACKING_ID_COLLISION"
        );
      }

      if (error instanceof AppError) {
        throw error;
      }

      console.error("[Shipment Create Error]", error);
      throw new AppError(
        "Unable to create shipment in PostgreSQL.",
        503,
        "DATABASE_UNAVAILABLE"
      );
    }
  }

  throw new AppError(
    "Unable to generate tracking number.",
    500,
    "TRACKING_GENERATION_FAILED"
  );
};

export const updateShipmentStatus = async (
  rawId: string,
  input: UpdateShipmentStatusInput,
  adminId: string
) => {
  const parsedId = shipmentIdParamSchema.safeParse(rawId);
  if (!parsedId.success) {
    throw new AppError("Invalid shipment ID.", 400, "INVALID_SHIPMENT_ID");
  }

  ensureDatabaseReady();
  const shipmentId = parsedId.data;

  // Idempotency deduplication check before transaction
  if (input.idempotencyKey) {
    const existingEvent = await prisma.trackingHistory.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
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
      },
    });

    if (existingEvent && existingEvent.shipmentId === shipmentId) {
      const shipment = await prisma.shipment.findUniqueOrThrow({
        where: { id: shipmentId },
        select: ADMIN_SHIPMENT_SELECT,
      });
      return {
        shipment,
        trackingEvent: existingEvent,
        deduplicated: true,
      };
    }
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.shipment.findUnique({
        where: { id: shipmentId },
        select: {
          id: true,
          trackingNumber: true,
          currentStatus: true,
          currentLocation: true,
          bookingDate: true,
          expectedDeliveryDate: true,
          version: true,
          isArchived: true,
          trackingHistory: {
            orderBy: [
              { eventTimestamp: "desc" },
              { createdAt: "desc" },
              { id: "desc" },
            ],
            take: 1,
            select: {
              id: true,
              status: true,
              location: true,
              description: true,
            },
          },
        },
      });

      if (!existing) {
        throw new AppError("Shipment record not found.", 404, "SHIPMENT_NOT_FOUND");
      }

      if (existing.isArchived) {
        throw new AppError(
          "Archived shipments cannot be updated.",
          409,
          "SHIPMENT_ARCHIVED"
        );
      }

      // Optimistic concurrency check
      if (
        input.expectedVersion !== undefined &&
        existing.version !== input.expectedVersion
      ) {
        const latestShipment = await tx.shipment.findUnique({
          where: { id: existing.id },
          select: ADMIN_SHIPMENT_SELECT,
        });
        throw new AppError(
          "This shipment was updated by another session. Review the latest state before retrying.",
          409,
          "CONCURRENT_UPDATE_CONFLICT",
          { latestShipment }
        );
      }

      const fromStatus = existing.currentStatus;
      const toStatus = input.status;
      const terminal = isTerminalStatus(fromStatus);

      if (terminal) {
        if (!input.isCorrection) {
          throw new AppError(
            `Shipment is already in terminal status "${fromStatus}". Enable terminal correction mode with an explicit reason to amend it.`,
            409,
            "INVALID_STATUS_TRANSITION"
          );
        }
        if (fromStatus === toStatus) {
          throw new AppError(
            `Correction status must differ from current terminal status "${fromStatus}".`,
            409,
            "INVALID_STATUS_TRANSITION"
          );
        }
      } else if (!canTransitionStatus(fromStatus, toStatus, false)) {
        throw new AppError(
          `Cannot transition shipment status from "${fromStatus}" to "${toStatus}".`,
          409,
          "INVALID_STATUS_TRANSITION"
        );
      }

      // Prevent identical repeat submissions for repeatable transit/hub updates
      if (fromStatus === toStatus && REPEATABLE_HUB_STATUSES.has(toStatus)) {
        const latestEvent = existing.trackingHistory[0];
        if (
          latestEvent &&
          latestEvent.location.trim().toLowerCase() ===
            input.location.trim().toLowerCase() &&
          latestEvent.description.trim().toLowerCase() ===
            input.description.trim().toLowerCase()
        ) {
          throw new AppError(
            "Duplicate tracking update detected. Change the location or description to record a new transit event.",
            409,
            "DUPLICATE_TRACKING_EVENT"
          );
        }
      }

      if (input.expectedDeliveryDate) {
        const nextExpectedMs = Date.parse(input.expectedDeliveryDate);
        if (nextExpectedMs < existing.bookingDate.getTime()) {
          throw new AppError(
            "Expected delivery date cannot be earlier than the booking date.",
            400,
            "VALIDATION_ERROR"
          );
        }
      }

      const serverNow = new Date();
      const istDate = formatIstDate(serverNow);
      const istTime = formatIstTime(serverNow);

      const updateData: Prisma.ShipmentUpdateManyMutationInput = {
        currentStatus: toStatus,
        currentLocation: input.location,
        version: { increment: 1 },
        ...(toStatus === ShipmentStatus.DELIVERED
          ? { deliveredAt: serverNow }
          : {}),
        ...(input.clearExpectedDeliveryDate
          ? { expectedDeliveryDate: null }
          : input.expectedDeliveryDate
          ? { expectedDeliveryDate: new Date(input.expectedDeliveryDate) }
          : {}),
      };

      const updatedResult = await tx.shipment.updateMany({
        where: {
          id: existing.id,
          version: existing.version,
        },
        data: updateData,
      });

      if (updatedResult.count === 0) {
        const latestShipment = await tx.shipment.findUnique({
          where: { id: existing.id },
          select: ADMIN_SHIPMENT_SELECT,
        });
        throw new AppError(
          "Concurrent update detected while saving status. Please review the latest shipment state.",
          409,
          "CONCURRENT_UPDATE_CONFLICT",
          { latestShipment }
        );
      }

      const trackingEvent = await tx.trackingHistory.create({
        data: {
          shipmentId: existing.id,
          previousStatus: fromStatus,
          status: toStatus,
          location: input.location,
          eventDate: istDate,
          eventTime: istTime,
          eventTimestamp: serverNow,
          description: input.description,
          internalRemarks: input.internalRemarks ?? null,
          eventType: terminal
            ? TrackingEventType.CORRECTION
            : TrackingEventType.STATUS_UPDATE,
          correctionReason: terminal ? input.correctionReason ?? null : null,
          idempotencyKey: input.idempotencyKey ?? null,
          updatedByAdminId: adminId,
        },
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
      });

      const updatedShipment = await tx.shipment.findUniqueOrThrow({
        where: { id: existing.id },
        select: ADMIN_SHIPMENT_SELECT,
      });

      return {
        shipment: updatedShipment,
        trackingEvent,
        deduplicated: false,
      };
    },
    {
      maxWait: 10000,
      timeout: 15000,
    }
    );

    return result;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(
        "Duplicate tracking update submission detected.",
        409,
        "DUPLICATE_TRACKING_EVENT"
      );
    }
    console.error("[Status Update Error]", error);
    throw new AppError(
      "Unable to update shipment status in PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const trackShipmentByNumber = async (rawTrackingNumber: string) => {
  const parsed = trackingParamSchema.safeParse(rawTrackingNumber);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? "Invalid tracking number.",
      400,
      "INVALID_TRACKING_NUMBER"
    );
  }

  ensureDatabaseReady();
  const trackingNumber = parsed.data;

  try {
    const shipment = await prisma.shipment.findFirst({
      where: { trackingNumber, isArchived: false },
      select: {
        trackingNumber: true,
        currentStatus: true,
        currentLocation: true,
        bookingDate: true,
        origin: true,
        destination: true,
        shipmentType: true,
        expectedDeliveryDate: true,
        updatedAt: true,
        trackingHistory: {
          orderBy: [
            { eventTimestamp: "asc" },
            { createdAt: "asc" },
            { id: "asc" },
          ],
          select: {
            id: true,
            status: true,
            location: true,
            eventDate: true,
            eventTime: true,
            eventTimestamp: true,
            description: true,
          },
        },
      },
    });

    if (!shipment) {
      throw new AppError(
        `No shipment found with tracking number "${trackingNumber}". Please verify the number and try again.`,
        404,
        "SHIPMENT_NOT_FOUND"
      );
    }

    const latestLocation =
      shipment.currentLocation ||
      shipment.trackingHistory[shipment.trackingHistory.length - 1]?.location ||
      shipment.origin;

    // Explicit customer-safe allowlist DTO
    return {
      trackingNumber: shipment.trackingNumber,
      currentStatus: shipment.currentStatus,
      currentLocation: latestLocation,
      origin: shipment.origin,
      destination: shipment.destination,
      shipmentType: shipment.shipmentType,
      bookingDate: shipment.bookingDate,
      expectedDeliveryDate: shipment.expectedDeliveryDate,
      updatedAt: shipment.updatedAt,
      trackingHistory: shipment.trackingHistory.map((item) => ({
        id: item.id,
        status: item.status,
        location: item.location,
        eventDate: item.eventDate,
        eventTime: item.eventTime,
        eventTimestamp: item.eventTimestamp,
        description: item.description,
      })),
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      "Unable to query the shipment database right now. Verify PostgreSQL is running.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const listShipments = async (query: ListShipmentsQuery) => {
  ensureDatabaseReady();

  const where: Prisma.ShipmentWhereInput = {
    ...(query.includeArchived ? {} : { isArchived: false }),
  };

  if (query.status) {
    where.currentStatus = query.status;
  }

  if (query.bookingDate) {
    const start = new Date(`${query.bookingDate}T00:00:00.000Z`);
    const end = new Date(`${query.bookingDate}T23:59:59.999Z`);
    where.bookingDate = { gte: start, lte: end };
  }

  if (query.search) {
    const term = query.search;
    where.OR = [
      { trackingNumber: { contains: term, mode: "insensitive" } },
      { senderName: { contains: term, mode: "insensitive" } },
      { receiverName: { contains: term, mode: "insensitive" } },
      { origin: { contains: term, mode: "insensitive" } },
      { destination: { contains: term, mode: "insensitive" } },
      { currentLocation: { contains: term, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  try {
    const [total, items] = await Promise.all([
      prisma.shipment.count({ where }),
      prisma.shipment.findMany({
        where,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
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
          isArchived: true,
          updatedAt: true,
        },
      }),
    ]);

    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  } catch {
    throw new AppError(
      "Unable to load shipments from PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const getShipmentByIdForAdmin = async (rawId: string) => {
  const parsed = shipmentIdParamSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new AppError("Invalid shipment ID.", 400, "INVALID_SHIPMENT_ID");
  }

  ensureDatabaseReady();

  try {
    const shipment = await prisma.shipment.findUnique({
      where: { id: parsed.data },
      select: ADMIN_SHIPMENT_SELECT,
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
      "Unable to load shipment details from PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const updateShipmentForAdmin = async (
  rawId: string,
  input: UpdateShipmentInput
) => {
  const parsed = shipmentIdParamSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new AppError("Invalid shipment ID.", 400, "INVALID_SHIPMENT_ID");
  }

  ensureDatabaseReady();

  try {
    const existing = await prisma.shipment.findUnique({
      where: { id: parsed.data },
      select: { id: true, origin: true, destination: true, isArchived: true },
    });

    if (!existing) {
      throw new AppError("Shipment record not found.", 404, "SHIPMENT_NOT_FOUND");
    }

    if (existing.isArchived) {
      throw new AppError(
        "Archived shipments cannot be modified.",
        409,
        "SHIPMENT_ARCHIVED"
      );
    }

    const nextOrigin = input.origin ?? existing.origin;
    const nextDestination = input.destination ?? existing.destination;
    if (nextOrigin.toLowerCase() === nextDestination.toLowerCase()) {
      throw new AppError(
        "Origin and destination cannot be identical.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const updated = await prisma.shipment.update({
      where: { id: existing.id },
      data: {
        ...(input.senderName !== undefined ? { senderName: input.senderName } : {}),
        ...(input.senderPhone !== undefined ? { senderPhone: input.senderPhone } : {}),
        ...(input.senderEmail !== undefined
          ? { senderEmail: input.senderEmail ?? null }
          : {}),
        ...(input.senderAddress !== undefined
          ? { senderAddress: input.senderAddress }
          : {}),
        ...(input.senderCity !== undefined ? { senderCity: input.senderCity } : {}),
        ...(input.senderState !== undefined ? { senderState: input.senderState } : {}),
        ...(input.senderPincode !== undefined
          ? { senderPincode: input.senderPincode }
          : {}),
        ...(input.receiverName !== undefined
          ? { receiverName: input.receiverName }
          : {}),
        ...(input.receiverPhone !== undefined
          ? { receiverPhone: input.receiverPhone }
          : {}),
        ...(input.receiverEmail !== undefined
          ? { receiverEmail: input.receiverEmail ?? null }
          : {}),
        ...(input.receiverAddress !== undefined
          ? { receiverAddress: input.receiverAddress }
          : {}),
        ...(input.receiverCity !== undefined
          ? { receiverCity: input.receiverCity }
          : {}),
        ...(input.receiverState !== undefined
          ? { receiverState: input.receiverState }
          : {}),
        ...(input.receiverPincode !== undefined
          ? { receiverPincode: input.receiverPincode }
          : {}),
        ...(input.shipmentType !== undefined
          ? { shipmentType: input.shipmentType }
          : {}),
        ...(input.parcelDescription !== undefined
          ? { parcelDescription: input.parcelDescription }
          : {}),
        ...(input.packageCount !== undefined
          ? { packageCount: input.packageCount }
          : {}),
        ...(input.weight !== undefined ? { weight: input.weight } : {}),
        ...(input.dimensions !== undefined
          ? { dimensions: input.dimensions ?? null }
          : {}),
        ...(input.declaredValue !== undefined
          ? { declaredValue: input.declaredValue ?? null }
          : {}),
        ...(input.origin !== undefined ? { origin: input.origin } : {}),
        ...(input.destination !== undefined
          ? { destination: input.destination }
          : {}),
        ...(input.expectedDeliveryDate !== undefined
          ? {
              expectedDeliveryDate: input.expectedDeliveryDate
                ? new Date(input.expectedDeliveryDate)
                : null,
            }
          : {}),
        ...(input.specialInstructions !== undefined
          ? { specialInstructions: input.specialInstructions ?? null }
          : {}),
        ...(input.internalNotes !== undefined
          ? { internalNotes: input.internalNotes ?? null }
          : {}),
      },
      select: ADMIN_SHIPMENT_SELECT,
    });

    return updated;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      "Unable to update shipment in PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const archiveShipmentForAdmin = async (rawId: string) => {
  const parsed = shipmentIdParamSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new AppError("Invalid shipment ID.", 400, "INVALID_SHIPMENT_ID");
  }

  ensureDatabaseReady();

  try {
    const existing = await prisma.shipment.findUnique({
      where: { id: parsed.data },
      select: { id: true, trackingNumber: true, isArchived: true },
    });

    if (!existing) {
      throw new AppError("Shipment record not found.", 404, "SHIPMENT_NOT_FOUND");
    }

    if (existing.isArchived) {
      return {
        id: existing.id,
        trackingNumber: existing.trackingNumber,
        isArchived: true,
      };
    }

    const archived = await prisma.shipment.update({
      where: { id: existing.id },
      data: {
        isArchived: true,
        archivedAt: new Date(),
      },
      select: {
        id: true,
        trackingNumber: true,
        isArchived: true,
        archivedAt: true,
      },
    });

    return archived;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      "Unable to archive shipment in PostgreSQL.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};
