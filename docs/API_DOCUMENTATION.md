# API Documentation — Courier Shipment Tracking System

Base URL: `<BACKEND_URL>/api` (default local development: `http://localhost:5000/api`)

All responses use standard JSON envelopes (except binary CSV/PDF/image endpoints):
- Success: `{ "success": true, "data": { ... } }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details"?: ... } }`

---

## 1. Health Checks (Public)
- `GET /api/health` — Liveness + DB status (`200`).
- `GET /api/health/live` — Lightweight process liveness (`200`).
- `GET /api/health/ready` — Strict PostgreSQL readiness (`200` if `connected`, `503` if degraded).

## 2. Public Company Branding (Public)
- `GET /api/public/company` — Returns public branding (`companyName`, `tagline`, `hasLogo`, `logoUrl`, `address`, `city`, `state`, `pincode`, `phone`, `supportEmail`, `websiteUrl`, `businessHours`, `description`, `socialLinks`, `customerTrackingUrl`, `defaultSupportMessage`, `receiptFooter`, `receiptTerms`). Never exposes internal paths, `trackingPrefix`, `gstNumber`, or credentials.
- `GET /api/public/company/logo` — Streams uploaded PNG/JPEG/WEBP company logo (`404` if none uploaded).

## 3. Public Customer Tracking (Public, Rate Limited)
- `GET /api/shipments/track/:trackingNumber` (also aliased at `GET /api/tracking/:trackingNumber`)
  - `Cache-Control: no-store`
  - Returns customer-safe tracking summary (`trackingNumber`, `currentStatus`, `currentLocation`, `origin`, `destination`, `shipmentType`, `bookingDate`, `expectedDeliveryDate`, `updatedAt`, chronological `trackingHistory[]`).
  - Excludes sender/receiver phone numbers, emails, street addresses, `internalNotes`, `internalRemarks`, admin IDs, and internal shipment primary IDs.
  - `404 SHIPMENT_NOT_FOUND` if missing or archived.

## 4. Admin Authentication & Account Management
- `POST /api/auth/login` — Body: `{ email, password, rememberMe? }`. Sets `HttpOnly` cookie `admin_token`. Rate-limited (`20 req/min`).
- `GET /api/auth/me` — **Auth required.** Returns `{ admin }`. Validates active admin and `tokenVersion`.
- `PATCH /api/auth/profile` — **Auth required.** Body: `{ name }`.
- `POST /api/auth/change-password` — **Auth required.** Body: `{ currentPassword, newPassword, confirmPassword }`. Increments `Admin.tokenVersion`, revoking prior JWT sessions, and clears cookie.
- `POST /api/auth/logout` — Clears `admin_token` cookie (`200`).
- `GET /api/admin/overview` — **Auth required.** Returns active admin session & operational summary.

## 5. Dashboard Analytics (Auth Required)
- `GET /api/dashboard/stats` — Total counts across all 10 `ShipmentStatus` values + status breakdown.
- `GET /api/dashboard/recent-shipments?limit=` — Latest non-archived shipments.
- `GET /api/dashboard/recent-activity?limit=` — Latest `TrackingHistory` entries with tracking numbers and admin names.

## 6. Shipment Management (Auth Required)
- `POST /api/shipments` — Creates shipment in `BOOKED` status + initial `TrackingHistory` entry inside a DB transaction; backend generates unique tracking ID using configured `CompanySettings.trackingPrefix` (retries on unique constraint collision).
- `GET /api/shipments` — Query: `search`, `status`, `bookingDate`, `includeArchived`, `sortBy`, `sortOrder`, `page`, `limit`.
- `GET /api/shipments/:id` — Full admin shipment record including `trackingHistory` & `internalNotes`.
- `PATCH /api/shipments/:id` — Updates editable metadata (`trackingNumber`, `currentStatus`, and `trackingHistory` remain immutable here).
- `PATCH /api/shipments/:id/status` — Transactional status update enforcing allowed transitions, terminal status protection (requires `isCorrection: true` + `correctionReason`), optimistic concurrency (`expectedVersion`), idempotency (`idempotencyKey`), IST timestamps (`Asia/Kolkata`), and `deliveredAt` recording.
- `DELETE /api/shipments/:id` — Soft-archives shipment (`isArchived: true`, `archivedAt`). Does not destroy audit history.

## 7. Tracking History Audit Log (Auth Required)
- `GET /api/tracking-history` — Query: `search`, `status`, `location`, `adminId`, `startDate`, `endDate`, `sortOrder`, `page`, `limit`.
- `GET /api/tracking-history/export` — Downloads UTF-8 BOM CSV (`text/csv`) matching query (`scope=all|page`, excludes `internalRemarks`).
- `GET /api/shipments/:id/history` — Chronological history for a single shipment.

## 8. AWB Receipt, Barcode, QR & PDF (Auth Required)
- `GET /api/shipments/:id/receipt-data` — Returns receipt-safe shipment details (excludes `internalNotes`), company settings, `trackingUrl`, `barcodeDataUrl` (CODE128 PNG), and `qrDataUrl` (QR PNG).
- `GET /api/shipments/:id/receipt?format=a4|label` — Downloads binary PDF (`AWB-<trackingNumber>.pdf` or `LABEL-<trackingNumber>.pdf`).

## 9. Reports & CSV Export (Auth Required)
All endpoints share validated filters: `startDate`, `endDate` (`YYYY-MM-DD` evaluated in `Asia/Kolkata`), `status` (any `ShipmentStatus` or `PENDING`), `origin`, `destination`, `shipmentType`, `search`, `groupBy` (`auto|day|week|month`), `sortBy`, `sortOrder`, `page`, `limit`, `scope` (`all|page`).
- `GET /api/reports/summary`
- `GET /api/reports/shipment-volume`
- `GET /api/reports/status-distribution`
- `GET /api/reports/delivery-performance`
- `GET /api/reports/top-destinations`
- `GET /api/reports/shipments`
- `GET /api/reports/export` — Downloads UTF-8 BOM CSV (excludes `internalNotes`, phone numbers, and street addresses).

## 10. Company Settings (Auth Required)
- `GET /api/settings/company`
- `PATCH /api/settings/company`
- `POST /api/settings/company/logo` (`multipart/form-data`, field `logo`, PNG/JPEG/WEBP, max 2 MB, magic-byte checked)
- `DELETE /api/settings/company/logo`
