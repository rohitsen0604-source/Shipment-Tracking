# PostgreSQL Backup & Recovery Guide

## 1. What to Back Up

1. **PostgreSQL Database (`Shipmenttracking`)**: Contains `admins`, `shipments`, `tracking_history`, and `company_settings`.
2. **Uploaded Branding Assets (`backend/uploads/logos/`)**: Contains company logo files referenced by `company_settings.logoFilename`.

Always take a database backup **before** applying any new Prisma migration (`npx prisma migrate deploy`).

---

## 2. Backup Commands

Store backups outside application containers/build folders (e.g., encrypted cloud bucket or off-host backup volume).

### Logical Database Dump (Custom Compressed Format)
```bash
# Supply DATABASE_URL via secure environment without committing credentials
pg_dump "$DATABASE_URL" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file="backup-courier-$(date +%Y%m%d-%H%M%S).dump"
```

### Uploaded Logo Assets Archive
```bash
tar -czf "backup-logos-$(date +%Y%m%d-%H%M%S).tar.gz" -C backend/uploads logos
```

---

## 3. Restore Verification Procedure

> **Rule**: Never restore backups over a live database without explicit owner approval. Test recovery only against a newly created disposable/staging database first.

### Step 1: Create Isolated Target Database
```bash
createdb courier_restore_test
```

### Step 2: Restore Dump Into Isolated Database
```bash
pg_restore \
  --dbname="postgresql://<USER>:<PASSWORD>@<HOST>:5432/courier_restore_test" \
  --no-owner \
  --no-privileges \
  --clean \
  --if-exists \
  backup-courier-YYYYMMDD-HHMMSS.dump
```

### Step 3: Verify Restored Row Counts & Migration Consistency
```bash
DATABASE_URL="postgresql://<USER>:<PASSWORD>@<HOST>:5432/courier_restore_test" \
  npx prisma migrate status

psql "$RESTORE_DATABASE_URL" -c "SELECT COUNT(*) AS admins FROM admins;"
psql "$RESTORE_DATABASE_URL" -c "SELECT COUNT(*) AS shipments FROM shipments;"
psql "$RESTORE_DATABASE_URL" -c "SELECT COUNT(*) AS history FROM tracking_history;"
```

### Step 4: Restore Uploaded Logo Directory
```bash
mkdir -p backend/uploads
tar -xzf backup-logos-YYYYMMDD-HHMMSS.tar.gz -C backend/uploads
```

---

## 4. Migration Safety Rules

- Use `npx prisma migrate deploy` for controlled schema updates in staging/production.
- **Never** execute `prisma migrate reset`, `TRUNCATE`, or `DROP TABLE` against a production or client database.
- Verify any backup created in this environment against a disposable database before relying on it in production (no restore drill was executed against Neon during this audit because no disposable PostgreSQL target was provisioned).
