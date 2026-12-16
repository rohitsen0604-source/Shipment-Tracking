-- AlterTable
ALTER TABLE "shipments" ADD COLUMN     "archivedAt" TIMESTAMP(3),
ADD COLUMN     "declaredValue" DOUBLE PRECISION,
ADD COLUMN     "dimensions" TEXT,
ADD COLUMN     "internalNotes" TEXT,
ADD COLUMN     "isArchived" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "packageCount" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "receiverCity" TEXT,
ADD COLUMN     "receiverEmail" TEXT,
ADD COLUMN     "receiverPincode" TEXT,
ADD COLUMN     "receiverState" TEXT,
ADD COLUMN     "senderCity" TEXT,
ADD COLUMN     "senderEmail" TEXT,
ADD COLUMN     "senderPincode" TEXT,
ADD COLUMN     "senderState" TEXT,
ADD COLUMN     "specialInstructions" TEXT;

-- CreateIndex
CREATE INDEX "shipments_isArchived_bookingDate_idx" ON "shipments"("isArchived", "bookingDate");

-- CreateIndex
CREATE INDEX "shipments_senderName_idx" ON "shipments"("senderName");

-- CreateIndex
CREATE INDEX "shipments_receiverName_idx" ON "shipments"("receiverName");
