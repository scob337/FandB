# Database Migration Guide: Supabase PostgreSQL to Standalone VPS PostgreSQL

This document outlines the end-to-end, zero-data-loss migration procedure for transitioning **Mal & A'mal Magazine (مجلة مال وأعمال)** from Supabase-hosted PostgreSQL to a dedicated self-hosted PostgreSQL instance on a Virtual Private Server (VPS).

---

## 1. Architectural Portability Principles

The platform was intentionally built using strict portability rules:
- **Prisma ORM as Primary Abstraction**: All queries and schemas rely on standard PostgreSQL features.
- **No Supabase-Specific Dependencies**: No proprietary Supabase Auth, Edge Functions, or Postgres extensions (e.g. `pg_net` or `supabase_vault`) are coupled to the application logic.
- **External Environment Configuration**: The database endpoint is solely determined by `DATABASE_URL`.
- **Media Decoupling**: Uploaded binaries reside in S3-compatible object storage (e.g., Cloudflare R2, MinIO, AWS S3), not inside PostgreSQL binary columns.

---

## 2. Pre-Migration Checklist

1. [ ] Provision the VPS with Ubuntu 24.04 LTS (or equivalent) and PostgreSQL 16+.
2. [ ] Ensure SSL certificates (Let's Encrypt / Certbot) and Nginx reverse proxy are prepared.
3. [ ] Verify SSH access and network firewall rules (`ufw allow 5432` restricted to app server IP or internal network).
4. [ ] Schedule a maintenance window and announce temporary read-only mode if necessary.

---

## 3. Step-by-Step Migration Procedure

### Step 1: Backup Current Supabase Database

Generate a compressed, consistent logical dump from the Supabase PostgreSQL cluster:

```bash
# Dump the complete database schema and data
pg_dump \
  -h db.<supabase-project-ref>.supabase.co \
  -p 5432 \
  -U postgres \
  -d postgres \
  --format=custom \
  --no-owner \
  --no-privileges \
  --exclude-schema='auth' \
  --exclude-schema='storage' \
  --exclude-schema='realtime' \
  --exclude-schema='supabase_functions' \
  -f malaw3mal_backup_$(date +%Y%m%d_%H%M%S).dump
```

> **Note**: Exclude Supabase internal system schemas (`auth`, `storage`, `realtime`) so that the backup contains only clean application tables (`users`, `articles`, `categories`, `media`, etc.).

---

### Step 2: Set Up Standalone PostgreSQL on VPS

On the target VPS:

```bash
# Install PostgreSQL
sudo apt update && sudo apt install -y postgresql postgresql-contrib

# Create database and user
sudo -u postgres psql << EOF
CREATE USER mal_app WITH PASSWORD 'StrongRandomAppPassword123!';
CREATE DATABASE mal_production OWNER mal_app;
GRANT ALL PRIVILEGES ON DATABASE mal_production TO mal_app;
\c mal_production
GRANT ALL ON SCHEMA public TO mal_app;
EOF
```

Configure `pg_hba.conf` and `postgresql.conf` to allow secure TLS connections from your application server.

---

### Step 3: Restore Database Backup on VPS

Transfer the `.dump` file to the VPS and restore it:

```bash
pg_restore \
  -h localhost \
  -p 5432 \
  -U mal_app \
  -d mal_production \
  --clean \
  --if-exists \
  --no-owner \
  --no-privileges \
  malaw3mal_backup_*.dump
```

---

### Step 4: Schema & Migration Synchronization

Run Prisma migration verification on the application server targeting the new database:

```bash
export DATABASE_URL="postgresql://mal_app:StrongRandomAppPassword123!@vps-ip:5432/mal_production?schema=public&sslmode=prefer"

# Check migration status
npx prisma migrate status

# Apply any pending migrations if needed
npx prisma migrate deploy

# If the Prisma schema contains changes that are not in a migration yet
pnpm exec prisma db push
```

For local Prisma CLI commands, `prisma.config.ts` loads `.env`. Set
`STORAGE_PRISMA_DATABASE_URL` to the direct PostgreSQL connection; if it is
blank, Prisma falls back to `DATABASE_URL`. Do not use a pooled URL for
migrations.

The unique visitor and article reader reports require the `site_visitors`,
`site_visits`, and `article_views` tables from `prisma/schema.prisma`. Apply the
schema before deploying the application. Keep `VISITOR_HASH_SECRET` stable
(or keep `AUTH_SECRET` stable when using its fallback) so existing visitor
identifiers continue to match.

#### Recovering a failed first deployment

The migration history includes an initial schema migration before
`20260603000000_category_hero_content`. If the category migration already
failed on an empty database because `categories` does not exist, mark that
failed attempt as rolled back and then deploy the complete migration history:

```bash
pnpm exec prisma migrate resolve --rolled-back 20260603000000_category_hero_content
pnpm exec prisma migrate deploy
```

Run both commands with the same database URL used by the failed deployment.
Do not apply the initial migration to a database that already contains
application tables; verify and baseline an existing schema separately before
deploying.

---

### Step 5: Data Integrity Verification

Verify key record counts between Supabase and VPS:

```bash
# Run count checks on critical tables:
psql "$DATABASE_URL" -c "
  SELECT 'users' AS table_name, count(*) FROM users
  UNION ALL
  SELECT 'articles', count(*) FROM articles
  UNION ALL
  SELECT 'article_translations', count(*) FROM article_translations
  UNION ALL
  SELECT 'categories', count(*) FROM categories
  UNION ALL
  SELECT 'media', count(*) FROM media;
"
```

Verify that foreign key constraints, indexes, and full-text search indices are healthy:

```bash
npx prisma db pull --print
```

---

### Step 6: Application Environment Switch & Deployment

Update the production `.env` file on the web/API servers:

```env
# Before (Supabase):
# DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"

# After (VPS PostgreSQL):
DATABASE_URL="postgresql://mal_app:StrongRandomAppPassword123!@127.0.0.1:5432/mal_production?schema=public"
```

Restart the Node.js / Next.js production process:

```bash
pm2 reload mal-platform || systemctl restart mal-platform
```

---

### Step 7: Post-Migration Application Verification

Test the live application endpoints:
1. `GET /api/v1/health` — Ensure DB connection returns `status: "healthy"`.
2. `GET /api/v1/articles?locale=ar` — Verify homepage and latest news queries.
3. `POST /api/v1/auth/login` — Test administrative login with existing hashed credentials.
4. `POST /api/v1/dashboard/articles` — Create and publish a test article to verify transactional writes.

---

### Step 8: Rollback Plan (If Needed)

If an unexpected issue occurs:
1. Switch `DATABASE_URL` in `.env` back to the Supabase connection string.
2. Restart the application (`pm2 reload mal-platform`).
3. Re-enable traffic.
