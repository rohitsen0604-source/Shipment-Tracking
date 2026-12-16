-- AlterTable admins
ALTER TABLE "admins" ADD COLUMN "tokenVersion" INTEGER NOT NULL DEFAULT 0;

-- CreateTable company_settings
CREATE TABLE "company_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "companyName" TEXT NOT NULL DEFAULT 'Meridian',
    "tagline" TEXT,
    "logoFilename" TEXT,
    "logoMimeType" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "phone" TEXT,
    "supportEmail" TEXT,
    "websiteUrl" TEXT,
    "businessHours" TEXT,
    "description" TEXT,
    "gstNumber" TEXT,
    "registrationNumber" TEXT,
    "socialLinks" JSONB,
    "trackingPrefix" TEXT NOT NULL DEFAULT 'TRK',
    "customerTrackingUrl" TEXT,
    "defaultSupportMessage" TEXT,
    "receiptFooter" TEXT,
    "receiptTerms" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex on shipments for reporting performance
CREATE INDEX "shipments_deliveredAt_idx" ON "shipments"("deliveredAt");
CREATE INDEX "shipments_origin_idx" ON "shipments"("origin");
CREATE INDEX "shipments_destination_idx" ON "shipments"("destination");
CREATE INDEX "shipments_shipmentType_idx" ON "shipments"("shipmentType");
