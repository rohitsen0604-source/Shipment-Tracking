-- AlterTable shipments
ALTER TABLE "shipments"
ADD COLUMN "currentLocation" TEXT,
ADD COLUMN "deliveredAt" TIMESTAMP(3),
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;

-- Backfill currentLocation from latest tracking_history or origin
UPDATE "shipments" s
SET "currentLocation" = COALESCE(
  (
    SELECT th."location"
    FROM "tracking_history" th
    WHERE th."shipmentId" = s."id"
    ORDER BY th."createdAt" DESC
    LIMIT 1
  ),
  s."origin"
)
WHERE s."currentLocation" IS NULL;

-- Backfill deliveredAt for already delivered shipments
UPDATE "shipments"
SET "deliveredAt" = "updatedAt"
WHERE "currentStatus" = 'DELIVERED' AND "deliveredAt" IS NULL;

-- AlterTable tracking_history
ALTER TABLE "tracking_history"
ADD COLUMN "correctionReason" TEXT,
ADD COLUMN "eventTimestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "eventType" "TrackingEventType" NOT NULL DEFAULT 'STATUS_UPDATE',
ADD COLUMN "idempotencyKey" TEXT,
ADD COLUMN "internalRemarks" TEXT,
ADD COLUMN "previousStatus" "ShipmentStatus";

-- Backfill eventTimestamp from createdAt for existing history records
UPDATE "tracking_history"
SET "eventTimestamp" = "createdAt";

-- CreateIndex
CREATE UNIQUE INDEX "tracking_history_idempotencyKey_key" ON "tracking_history"("idempotencyKey");
CREATE INDEX "tracking_history_shipmentId_idx" ON "tracking_history"("shipmentId");
CREATE INDEX "tracking_history_eventTimestamp_idx" ON "tracking_history"("eventTimestamp");
CREATE INDEX "tracking_history_status_idx" ON "tracking_history"("status");
CREATE INDEX "tracking_history_shipmentId_eventTimestamp_createdAt_id_idx" ON "tracking_history"("shipmentId", "eventTimestamp", "createdAt", "id");
