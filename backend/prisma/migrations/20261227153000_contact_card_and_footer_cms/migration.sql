-- AlterTable
ALTER TABLE "website_content"
ADD COLUMN "contactSectionDescription" TEXT NOT NULL DEFAULT 'Reach our dispatch coordination team directly by phone or email for parcel inquiries and delivery assistance.',
ADD COLUMN "contactCardBadge" TEXT NOT NULL DEFAULT 'Direct Operations Assistance',
ADD COLUMN "contactCardTitle" TEXT NOT NULL DEFAULT 'Connect directly with our support team',
ADD COLUMN "contactCardDescription" TEXT NOT NULL DEFAULT 'Keep your AWB tracking number handy when reaching out so our operations team can verify the latest transit checkpoint immediately.',
ADD COLUMN "contactCardLinkLabel" TEXT NOT NULL DEFAULT 'Track a Parcel First',
ADD COLUMN "footerDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN "footerNote" TEXT NOT NULL DEFAULT '24/7 Parcel Tracking · Operations Support',
ADD COLUMN "footerCopyright" TEXT NOT NULL DEFAULT '';
