# Courier Shipment Tracking & Management System

Commercial full-stack courier shipment tracking and dispatch operations platform built with a strict three-application architecture sharing one Express + TypeScript backend and one PostgreSQL + Prisma database.

---

## 1. Architecture & Technology Stack

- **Customer Website (`/customer`, Port `3000`)**: Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Lucide React. Registration-free public tracking, live auto-refresh, animated loading screen (`prefers-reduced-motion` aware), dynamic company branding, and direct support actions.
- **Admin Console (`/admin`, Port `3001`)**: Independent Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts. Protected dispatch dashboard, shipment creation, status lifecycle workflows, tracking audit logs, analytics/reports, CSV export, printable A4/4×6 AWB receipts, company settings, and password rotation.
- **Backend API (`/backend`, Port `5000`)**: Node.js, Express.js, TypeScript, Prisma ORM, PostgreSQL, JWT (`HttpOnly` cookies), `bcrypt`, `zod`, `helmet`, `multer`, `bwip-js` (CODE128), `qrcode`, `pdfkit`.

---

## 2. Folder Structure

```text
/
├── customer/                  # Independent Customer Web Application (port 3000)
│   ├── src/app/               # /, /track, /track/[trackingId], /about, /contact, error, not-found
│   ├── src/components/        # BrandLogo, CompanyProvider, CustomerLayout, HeroSection, ShipmentLoadingScreen, TrackingResultSection
│   ├── Dockerfile & .env.example
├── admin/                     # Independent Admin Dashboard Application (port 3001)
│   ├── src/app/               # /login, /dashboard, /shipments/*, /shipments/[id]/receipt, /tracking-history, /reports, /settings
│   ├── src/components/        # AdminLayout, StatsGrid, ReportsCharts, ReportsTable, AwbReceiptView, Modals
│   ├── Dockerfile & .env.example
├── backend/                   # Shared Express + Prisma API Server (port 5000)
│   ├── prisma/                # schema.prisma, migrations/, seed.ts, seedDemo.ts
│   ├── src/modules/           # auth, admin, shipments, tracking, dashboard, reports, receipts, settings
│   ├── tests/                 # Vitest unit & Supertest integration tests
│   ├── Dockerfile & .env.example
├── docs/                      # Detailed API, Demo, Deployment, Backup, and Test Reports
├── scripts/workspace.mjs      # Cross-platform monorepo runner
├── docker-compose.yml         # Optional container orchestration
└── package.json               # Root setup/dev/build/test/seed scripts
```

---

## 3. Prerequisites & Installation

- **Node.js** `>= 20.x`
- **npm** `>= 10.x`
- **PostgreSQL** `>= 14.x` (local instance or managed PostgreSQL such as Neon)

Install dependencies across all three apps:
```bash
npm run setup
# Or per folder:
cd backend && npm install && npx prisma generate
cd ../customer && npm install
cd ../admin && npm install
```

---

## 4. Environment Configuration

Copy each `.env.example` file and supply environment-specific values (never commit `.env` or `.env.local` files):

### Backend (`backend/.env`)
- `NODE_ENV` — `development` or `production`
- `PORT` — `5000`
- `DATABASE_URL` — PostgreSQL connection string (`?sslmode=require` when connecting to SSL cloud databases)
- `JWT_SECRET` — Strong random secret (`>= 32` characters in production)
- `JWT_EXPIRES_IN` — Token lifetime (default `1d`)
- `COOKIE_SAMESITE` — `lax` (recommended for same-apex subdomains) / `strict` / `none`
- `CUSTOMER_PUBLIC_URL` — Base URL used in QR codes (e.g. `http://localhost:3000` locally, `https://www.client-domain.com` in production)
- `ADMIN_PUBLIC_URL` — Admin portal URL (`http://localhost:3001`)
- `CORS_ALLOWED_ORIGINS` — Comma-separated allowlist (`http://localhost:3000,http://localhost:3001`)
- `UPLOAD_DIRECTORY` — Persistent logo storage directory (`uploads`)
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` — Development seed credentials

### Customer (`customer/.env.local`)
- `NEXT_PUBLIC_API_URL` (or `NEXT_PUBLIC_API_BASE_URL`) — `http://localhost:5000/api`

### Admin (`admin/.env.local`)
- `NEXT_PUBLIC_API_URL` (or `NEXT_PUBLIC_API_BASE_URL`) — `http://localhost:5000/api`
- `NEXT_PUBLIC_CUSTOMER_URL` — `http://localhost:3000`

---

## 5. Database Migrations, Admin Setup & Demo Seeding

```bash
cd backend
npx prisma migrate deploy       # Apply schema migrations safely (never reset client data)
npm run prisma:seed             # Create/update configured admin account
```

### Guarded Synthetic Demo Dataset
The demo seed script refuses to execute when `NODE_ENV=production` and avoids duplicate inserts:
```bash
npm run seed:demo               # Populates 30 synthetic demo shipments across all 10 statuses
npm run seed:demo:cleanup       # Deletes ONLY synthetic demo-tagged records (requires confirmation flag)
```

---

## 6. Startup, Build & Testing Commands

### Run All Three Applications Concurrently
```bash
npm run dev
```

### Run Applications Individually
```bash
cd backend && npm run dev       # http://localhost:5000 (API + /api/health)
cd customer && npm run dev      # http://localhost:3000
cd admin && npm run dev         # http://localhost:3001
```

### Automated Tests & Code Quality
```bash
npm test                        # Run backend Vitest unit + Supertest integration tests
npm run typecheck               # Typecheck backend, customer, and admin
npm run lint                    # ESLint verification across customer and admin
npm run build                   # Production builds across all three applications
```

---

## 7. Additional Documentation & Operational Guides

- [API Documentation](docs/API_DOCUMENTATION.md) — Complete verified API endpoint catalog
- [Client Demo Guide](docs/CLIENT_DEMO_GUIDE.md) — 5–10 minute client walkthrough
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md) — Subdomain HTTPS, CORS, logo volume, QR URL, & Docker notes
- [Database Backup & Restore](docs/DATABASE_BACKUP_RESTORE.md) — `pg_dump`, `pg_restore`, & logo backup procedures
- [Final Test Report](docs/FINAL_TEST_REPORT.md) — Verified build, test, and feature matrix

---

## 8. Troubleshooting & Known Limitations

- **QR Code Mobile Scanning on Localhost**: QR codes encode `CUSTOMER_PUBLIC_URL`. `localhost` works on the host machine but cannot be opened from an external phone unless configured with your LAN IP or a public HTTPS domain in `backend/.env` / `/settings`.
- **Logo Storage & PDF Embedding**: Uploaded logos persist under `backend/uploads/logos` (`UPLOAD_DIRECTORY`) and accept magic-byte-verified PNG/JPEG/WEBP (SVG/executables blocked). PNG or JPEG logos embed directly in server-generated PDF receipts (`pdfkit`); multi-replica cloud hosting should mount shared storage or swap to object storage (S3/R2).
- **Docker Verification**: `docker-compose.yml` and per-app Dockerfiles are included for optional containerized deployments; Docker runtime execution was not tested on this host because the `docker` CLI is unavailable.
