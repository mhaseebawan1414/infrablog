# InfraBlog v1 — Deployment Runbook
**Slug:** infrablog-v1-core
**Date:** 2026-04-19

---

## Pre-Deploy Checklist

- [ ] All CI checks green on `main` (lint, typecheck, unit tests, Prisma migrate)
- [ ] Reviewer APPROVED, QA PASS (see `docs/reviews/infrablog-v1-core.md`)
- [ ] Environment variables set in Vercel (web) and Railway (api) — see table below
- [ ] `DATABASE_URL` points to production PostgreSQL instance
- [ ] Prisma migration tested on staging environment and confirmed non-destructive
- [ ] Seed data applied to staging and verified (admin user, categories, tags, example posts)
- [ ] Lighthouse CI scores ≥ 95 on homepage and post reader page
- [ ] RSS/Atom feeds validated against W3C Feed Validator on staging
- [ ] `NEXTAUTH_SECRET` is a unique, cryptographically random value (≥ 32 chars)

---

## Environment Variables

| Variable | Service | Required | Description |
|----------|---------|----------|-------------|
| `DATABASE_URL` | API | Yes | PostgreSQL connection string (Railway/Render managed DB) |
| `JWT_SECRET` | API | Yes | Auth token signing secret; must match `NEXTAUTH_SECRET` |
| `SITE_URL` | API | Yes | Public site URL used for feed links and OG metadata (e.g. `https://infrablog.example.com`) |
| `NEXT_PUBLIC_API_URL` | Web | Yes | Backend Express API base URL (e.g. `https://api.infrablog.example.com`) |
| `PORT` | API | No | Express listen port; Railway injects automatically (default `4000`) |
| `NODE_ENV` | API | Yes | Set to `production` on Railway |
| `WEB_ORIGIN` | API | Yes | Allowed CORS origin (Vercel frontend URL) |
| `NEXTAUTH_URL` | Web | Yes | Canonical URL of the Next.js app; used by NextAuth for callbacks |
| `NEXTAUTH_SECRET` | Web | Yes | NextAuth signing secret; must match `JWT_SECRET` on the API |
| `NEXT_PUBLIC_SITE_URL` | Web | Yes | Public site URL for client-side OG/canonical link generation |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | API | Yes | Transactional email provider for author invitations (Resend or Postmark) |
| `ADMIN_API_KEY` | API | Yes | Internal key for protected admin bootstrapping endpoints; rotate after first deploy |

> **Never commit real values.** All secrets must be injected via Vercel and Railway environment variable dashboards. `.env` files must not be pushed to the repository.

---

## Deploy Steps

### First-time (initial release)

1. **Provision the database.** Create a managed PostgreSQL 16 instance on Railway or Render. Copy the connection string into the `DATABASE_URL` secret on both Railway (API service) and locally for the migration step.

2. **Run the initial migration against production.**
   ```bash
   DATABASE_URL="<production-connection-string>" \
     pnpm --filter @infrablog/db exec prisma migrate deploy
   ```

3. **Run the seed script** (one-time, creates admin user + example content):
   ```bash
   DATABASE_URL="<production-connection-string>" \
     pnpm --filter @infrablog/db exec prisma db seed
   ```

4. **Set all environment variables** in Vercel (for `apps/web`) and Railway (for `apps/api`) using the table above.

5. **Deploy `apps/api` to Railway.** Connect the repository; set the root directory to `apps/api`; set the build command to `pnpm build` and the start command to `node dist/index.js`.

6. **Deploy `apps/web` to Vercel.** Import the repository; set the root directory to `apps/web`; Vercel detects Next.js automatically.

7. **Verify** using the Post-Deploy Verification checklist below.

### Subsequent releases (continuous delivery)

1. Merge PR to `main` — CI runs lint, typecheck, unit tests, and `prisma migrate deploy` against the CI test database automatically.
2. Vercel auto-deploys `apps/web` on every push to `main` (preview on PRs, production on `main`).
3. Railway auto-deploys `apps/api` on every push to `main`.
4. If the release includes a schema change, run the migration before traffic shifts (see Migration section).

---

## Migration

All schema changes use Prisma Migrate. The migration command is:

```bash
pnpm --filter @infrablog/db exec prisma migrate deploy
```

**Timing:** Run against production immediately before the new API build goes live. For Railway, this can be configured as a pre-deploy command in the Railway service settings.

**Estimated downtime:** None for additive changes (adding columns with defaults, new tables, new indexes). Destructive changes (column drops, renames) require a multi-step expand/contract migration strategy and must be planned separately.

**FTS trigger migration:** The full-text search `tsvector` trigger (`packages/db/prisma/migrations/NNNN_add_fts_trigger/migration.sql`) is part of the initial migration and runs automatically via `prisma migrate deploy`. No manual SQL execution is required after the first deploy.

---

## Rollback

### Application rollback

1. In the Railway dashboard, navigate to the API service deployment history and redeploy the previous successful build.
2. In the Vercel dashboard, navigate to the deployment list and promote the previous production deployment using "Redeploy" or "Instant Rollback".
3. Alternatively, revert the merge commit on `main`:
   ```bash
   git revert -m 1 <merge-commit-sha>
   git push origin main
   ```
   Vercel and Railway auto-redeploy from the new `main` HEAD.

### Database rollback

> **Warning:** `prisma migrate deploy` applies migrations forward only. There is no automatic down-migration.

- If a migration must be reversed, restore from the most recent automated database backup (Railway and Render both provide point-in-time recovery).
- For additive migrations (the common case in v1), rollback is not required — the previous application version is compatible with the new schema.
- Document any manual SQL steps required in `docs/decisions/` as an ADR before executing.

---

## Post-Deploy Verification

Run these checks immediately after each production deploy:

- [ ] `GET /health` on the API returns `{ "status": "ok" }` with HTTP 200
- [ ] `GET /api/v1/posts` returns HTTP 200 with a `data` array
- [ ] Homepage (`/`) loads and displays the post list
- [ ] Individual post reader page (`/posts/<slug>`) renders MDX content and syntax-highlighted code blocks
- [ ] `/rss.xml` returns HTTP 200 with `Content-Type: application/rss+xml` and valid RSS 2.0
- [ ] `/atom.xml` returns HTTP 200 with `Content-Type: application/atom+xml` and valid Atom 1.0
- [ ] Dark/light toggle works and persists across page navigation (no flash of wrong theme)
- [ ] Admin dashboard (`/admin`) redirects to login when unauthenticated
- [ ] Admin dashboard is accessible after signing in with the seeded admin account
- [ ] Search (`/search?q=test`) returns results without errors
- [ ] Author profile page (`/authors/<id>`) loads correctly
- [ ] Lighthouse CI score ≥ 95 (Performance, Accessibility) on homepage — run via `pnpm lighthouse` or Vercel Analytics

---

## Monitoring and Alerts

- **Railway:** Enable deploy failure notifications (Slack/email) in the Railway project settings.
- **Vercel:** Enable deployment protection and failure alerts under Project Settings > Notifications.
- **Database:** Enable connection limit alerts and storage usage alerts on the Railway/Render database dashboard.
- **Uptime:** Configure an external uptime monitor (e.g. Better Uptime, UptimeRobot) against `GET /health` with a 1-minute interval and alert threshold of 2 consecutive failures.
- **Scheduler:** The `node-cron` job that publishes scheduled posts runs inside the API process. On startup the scheduler immediately queries for overdue posts (mitigating restart drift). Confirm post scheduling works by verifying a test post transitions from `scheduled` to `published` within 60 seconds of `scheduledAt`.

---

## Infrastructure Topology

```
Vercel (apps/web)
  └── ISR + SSR pages
  └── NextAuth.js session handling
  └── NEXT_PUBLIC_API_URL → Railway API

Railway (apps/api)
  └── Express REST API (:4000)
  └── node-cron scheduler (30s interval)
  └── DATABASE_URL → Railway PostgreSQL

Railway PostgreSQL 16
  └── Managed, with daily automated backups
  └── Connection pooling via PgBouncer (Railway default)
```
