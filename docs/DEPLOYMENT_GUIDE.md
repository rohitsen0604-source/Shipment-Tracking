# Production Deployment Guide

## 1. Recommended Production Architecture

Run the three applications as separate services behind HTTPS:

- **Customer Website (`customer/`)** -> `https://www.client-domain.com`
- **Admin Console (`admin/`)** -> `https://admin.client-domain.com`
- **Backend API (`backend/`)** -> `https://api.client-domain.com`
- **PostgreSQL** -> Managed PostgreSQL (e.g., Neon, RDS, Supabase, Cloud SQL) over SSL

> Using subdomains of the same apex domain (`www.`, `admin.`, `api.`) allows `HttpOnly; Secure; SameSite=Lax` cookies to authenticate reliably with strong CSRF protection. If `admin` and `api` are deployed on completely unrelated root domains, `COOKIE_SAMESITE=none` (requires HTTPS `Secure` flag) or BFF proxy routing is required—avoid disabling `HttpOnly` or `Secure`.

---

## 2. Environment Variables

### Backend (`backend/.env` or service environment)
- `NODE_ENV=production`
- `PORT=5000`
- `DATABASE_URL` — PostgreSQL connection string (`?sslmode=require` in cloud deployments)
- `JWT_SECRET` — Strong random secret (>= 32 characters, e.g., `openssl rand -base64 48`). Server startup validates strength in production and refuses placeholders.
- `JWT_EXPIRES_IN=1d`
- `COOKIE_SAMESITE=lax`
- `CUSTOMER_PUBLIC_URL=https://www.client-domain.com` (used to generate QR tracking URLs)
- `ADMIN_PUBLIC_URL=https://admin.client-domain.com`
- `CORS_ALLOWED_ORIGINS=https://www.client-domain.com,https://admin.client-domain.com` (wildcard `*` is blocked in production)
- `UPLOAD_DIRECTORY=/var/data/courier-uploads` (must point to persistent volume/disk)

### Customer (`customer/.env.local` / build-time environment)
- `NEXT_PUBLIC_API_URL=https://api.client-domain.com/api`

### Admin (`admin/.env.local` / build-time environment)
- `NEXT_PUBLIC_API_URL=https://api.client-domain.com/api`
- `NEXT_PUBLIC_CUSTOMER_URL=https://www.client-domain.com`

---

## 3. Persistent Logo Storage & QR Codes

- **Logo Storage**: Uploaded logos are written to `${UPLOAD_DIRECTORY}/logos`. In containerized/cloud deployments (`Docker`, `Render`, `Fly.io`, `ECS`), mount a persistent volume at `/app/uploads` (or `UPLOAD_DIRECTORY`). For multi-replica auto-scaling, migrate `settings.service.ts` storage adapter to object storage (S3 / Cloudflare R2 / GCS).
- **QR Codes**: QR codes encode `CompanySettings.customerTrackingUrl` (defaulting to `CUSTOMER_PUBLIC_URL`). Ensure `CUSTOMER_PUBLIC_URL` uses a public `https://` URL (or reachable LAN IP during local testing) so external mobile scanners can open tracking links.

---

## 4. Build, Migration & Startup Sequence

1. **Back up the database** before running schema changes (see [DATABASE_BACKUP_RESTORE.md](./DATABASE_BACKUP_RESTORE.md)).
2. **Apply Prisma migrations** (never run `prisma migrate reset` or `seedDemo` in production):
   ```bash
   cd backend
   npx prisma generate
   npx prisma migrate deploy
   ```
3. **Create initial Admin account** (one-time, with strong production credentials supplied via environment, then remove `SEED_ADMIN_PASSWORD` from runtime env if desired):
   ```bash
   cd backend
   npm run prisma:seed
   ```
4. **Build all applications**:
   ```bash
   npm run build
   ```
5. **Verify readiness**:
   - `GET https://api.client-domain.com/api/health/ready` returns `200` with `"database": "connected"`.

---

## 5. Docker Compose Deployment (Optional Self-Hosted)

A `docker-compose.yml` and per-app multi-stage `Dockerfile` definitions are included at the repository root.

> **Verification status**: Docker configurations were verified for file structure and syntax, while actual `docker compose build` / container runtime execution was **not tested** in this environment because the `docker` CLI is not installed on the host.

```bash
# Set POSTGRES_PASSWORD, JWT_SECRET, and public URLs in shell/.env
docker compose build
docker compose up -d postgres backend
docker compose exec backend npx prisma migrate deploy
docker compose up -d customer admin
```

---

## 6. Logging & Security Notes

- Backend logs structured JSON access lines (`requestId`, `method`, `route`, `status`, `durationMs`) and sanitized 5xx error logs without passwords, JWTs, cookies, or PII request bodies.
- `helmet` security headers and `express` `trust proxy` are active when `NODE_ENV=production`.
