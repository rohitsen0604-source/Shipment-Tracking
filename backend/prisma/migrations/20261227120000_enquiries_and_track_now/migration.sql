-- CreateEnum
CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'IN_REVIEW', 'RESOLVED');

-- AlterTable
ALTER TABLE "website_content"
ADD COLUMN "trackNowPageEyebrow" TEXT NOT NULL DEFAULT 'Detailed Consignment Tracker',
ADD COLUMN "trackNowPageTitle" TEXT NOT NULL DEFAULT 'Track Now',
ADD COLUMN "trackNowPageDescription" TEXT NOT NULL DEFAULT 'Enter your consignment number below for an immediate, full-detail breakdown of current status, route progress, and chronological checkpoint logs.',
ADD COLUMN "trackNowInputPlaceholder" TEXT NOT NULL DEFAULT 'Enter tracking number (e.g. SM202612160001)',
ADD COLUMN "aboutVisionBody" TEXT NOT NULL DEFAULT 'To set the benchmark for transparent, dependable parcel logistics where every sender and recipient has instant visibility from dispatch to doorstep.';

-- CreateTable
CREATE TABLE "customer_enquiries" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "trackingNumber" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'contact',
    "status" "EnquiryStatus" NOT NULL DEFAULT 'NEW',
    "adminNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customer_enquiries_referenceCode_key" ON "customer_enquiries"("referenceCode");

-- CreateIndex
CREATE INDEX "customer_enquiries_status_createdAt_idx" ON "customer_enquiries"("status", "createdAt");

-- CreateIndex
CREATE INDEX "customer_enquiries_createdAt_idx" ON "customer_enquiries"("createdAt");
