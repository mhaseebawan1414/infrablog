# InfraBlog v1 Core Platform — Code Review

**Slug:** infrablog-v1-core
**Reviewer:** reviewer
**Date:** 2026-04-19
**Verdict:** CHANGES_REQUESTED (critical issues were fixed inline; see "Fixes Applied")

---

## Summary

The developer has delivered a solid structural foundation for InfraBlog v1: a pnpm monorepo
with clearly separated `apps/api`, `apps/web`, and `packages/{db,ui,config}`; a clean Prisma
schema with correct snake_case → camelCase mapping; a well-structured Express API with Zod
validation; and a Next.js 14 App Router frontend with ISR, CSS custom-property theming, and
the correct font stack. The design language is faithful to the spec — minimal, typographically
considered, with no emoji soup or gradient excess.

However, the implementation has several **critical security and correctness gaps** that would
prevent a production deployment without remediation. Seven of these were fixed directly in the
source files by this reviewer (see "Fixes Applied"). Additionally, **zero tests exist**,
which is a hard blocker under the project's SDLC policy.

---

## Against Requirements (Acceptance Criteria)

### Feature 1: MDX Post Authoring

| AC | Status | Notes |
|----|--------|-------|
| AC-1.1 Live preview within 500ms | NOT MET | The editor is a plain `<textarea>` — no CodeMirror 6 and no live preview pane as specified in the architecture (§5.8). |
| AC-1.2 Front-matter fields persisted | PARTIAL | `title`, `slug`, `excerpt`, `content`, `coverImage`, `authorId`, `tagIds`, `categoryIds`, `ogTitle`, `ogDescription`, `ogImage`, `includeInFeed` are wired. `publishedAt` is not exposed as a user-settable field in the editor form. |
| AC-1.3 Missing title/slug → 422 inline | PARTIAL | API returns Zod 400 (mapped to `ValidationError`), not 422. The UI displays the raw error string but not inline adjacent to the field. |
| AC-1.4 Duplicate slug → 409 | NOT MET | No unique-constraint error handling; Prisma throws a P2002 which bubbles as a 500. |
| AC-1.5 Auto-save every 30 s | NOT MET | No auto-save interval implemented. |
| AC-1.6 Save-failed banner | NOT MET | No auto-save, so no retry banner. |
| AC-1.7 MDX parse errors surfaced in preview | NOT MET | No preview pane. |
| AC-1.8 localStorage fallback | NOT MET | No localStorage draft recovery. |

### Feature 2: Reader UI / Typography

| AC | Status | Notes |
|----|--------|-------|
| AC-2.1 680px max-width, 16px min padding | MET | `max-w-article` (680 px) + `px-6` applied to the article element. |
| AC-2.2 18px/1.75 desktop, 16px/1.7 mobile | PARTIAL | `.prose-article` sets `font-size: 1.0625rem` (17px), not the specified 18px; line-height 1.75 is correct. No mobile override to 16px/1.7. |
| AC-2.3 Heading hierarchy visually distinct | MET | h1/h2/h3 sizes defined in `.prose-article` with correct sizes. |
| AC-2.4 Lighthouse Accessibility ≥ 95 | NOT VERIFIED | No CI audit present. |
| AC-2.5 CLS < 0.1 | NOT VERIFIED | `next/font` is used correctly; no Lighthouse CI to verify. |
| AC-2.6 LCP < 2.5s | NOT VERIFIED | No CI benchmark. |
| AC-2.7 Reading time displayed | MET | `readingMinutes` computed by API, displayed in post header. |
| AC-2.8 Renders without JS | PARTIAL | Post page is a Server Component, but `MDXContent` is `"use client"` using `next-mdx-remote` (not `next-mdx-remote/rsc`). The MDX content will not render without JS. |

### Feature 3: Author Profiles + Multi-Author

| AC | Status | Notes |
|----|--------|-------|
| AC-3.1 Author avatar + name + profile link on post | MET | Post page renders avatar, name, and link to `/authors/:id`. |
| AC-3.2 Author profile lists posts, paginated at 10 | PARTIAL | List of published posts rendered, but **no pagination** — all posts returned at once by the API (no `page`/`limit` params in `getAuthor`). |
| AC-3.3 Admin can invite by email | NOT MET | No invitation API route implemented. |
| AC-3.4 Expired invite → error + re-invite offer | NOT MET | Not implemented. |
| AC-3.5 Author updates own profile only | NOT MET | No `PATCH /api/v1/authors/:id` implemented. |
| AC-3.6 Delete author → transfer posts | NOT MET | No user delete endpoint. |
| AC-3.7 Broken avatar URL → initials fallback | NOT MET | `<img>` tag with no `onError` fallback. |

### Feature 4: Tags, Categories, Search

| AC | Status | Notes |
|----|--------|-------|
| AC-4.1 Tags (max 10) + one category, stored relationally | PARTIAL | Relational storage correct. **No max-10-tags enforcement** at the API level. |
| AC-4.2 Tag/category pages paginated at 10 | NOT MET | No `/tags/[slug]` or `/categories/[slug]` frontend pages implemented. |
| AC-4.3 Empty tag/category → 200 with empty state | NOT MET | Pages not implemented. |
| AC-4.4 Search ≤ 300ms on 10,000 posts | NOT MET | Search uses Prisma `contains` (SQL `LIKE`) rather than the PostgreSQL FTS (`tsvector`/`tsquery`) mandated by the architecture. No GIN index will be used, and the 300ms target is unlikely to hold at scale. |
| AC-4.5 Search results include `matchedFields` | NOT MET | `matchedFields` omitted from search response. |
| AC-4.6 Query < 2 chars → empty, no DB call | FIXED | Was `min(1)`, fixed to short-circuit at < 2 chars (see Fixes Applied). |
| AC-4.7 Search scoped to published only | MET | `status: "PUBLISHED"` filter present. |
| AC-4.8 Frontend debounce 200ms | NOT MET | No search frontend page implemented. |

### Feature 5: Syntax-Highlighted Code Blocks

| AC | Status | Notes |
|----|--------|-------|
| AC-5.1 Server-side syntax highlighting | NOT MET | `CodeBlock` is a plain `<pre>` wrapper; `shiki` is listed as a dependency but never called anywhere in the codebase. `MDXContent` uses `next-mdx-remote` without a rehype plugin for highlighting. |
| AC-5.2 Geist Mono 14px, 1.6 line-height | MET | CSS defines `font-size: 0.875rem` (14px), `line-height: 1.6` for `pre`. |
| AC-5.3 Language label | NOT MET | No language label rendered. |
| AC-5.4 Copy button | NOT MET | No copy button implemented. |
| AC-5.5 Copy button keyboard-accessible | NOT MET | Not implemented. |
| AC-5.6 Dark/light syntax themes | NOT MET | Highlighting not implemented. |
| AC-5.7 Unknown language → plain text, no error | PARTIAL | Without highlighting, all code renders as plain text — so no error occurs, but intentional graceful handling is not coded. |

### Feature 6: Draft / Publish / Schedule Workflow

| AC | Status | Notes |
|----|--------|-------|
| AC-6.1 Default status draft, not public | MET | Schema defaults to `DRAFT`. |
| AC-6.2 Draft URL → 404 for unauthenticated | FIXED | Was returning the post regardless of status. Fixed (see Fixes Applied). |
| AC-6.3 Publishing sets publishedAt to UTC now | MET | `/publish` sets `publishedAt: new Date()`. |
| AC-6.4 Past scheduledAt → 422 | FIXED | Was returning 400. Fixed to 422 and also added EC-7 max 1-year guard. |
| AC-6.5 Scheduled post auto-publishes within 60s | NOT MET | **No background scheduler implemented.** The architecture required `node-cron`; it is not in `package.json` and there is no cron job in `index.ts`. |
| AC-6.6 Unpublish removes from listings immediately | NOT MET | No `/unpublish` endpoint. |
| AC-6.7 Status transition logged in audit_log | NOT MET | No `AuditLog` model in schema; no logging in publish/schedule handlers. |
| AC-6.8 Author cannot publish another's post | NOT MET | Auth middleware sets a single hardcoded user (`id: "admin", role: "ADMIN"`); per-resource ownership is never checked. |

### Feature 7: RSS Feed + OG Metadata

| AC | Status | Notes |
|----|--------|-------|
| AC-7.1 Valid RSS 2.0 at `/rss.xml` | PARTIAL | Feed is hand-rolled XML (correct structure), but was mounted at `/api/v1/feed/rss.xml` instead of `/rss.xml`. Fixed (see Fixes Applied). Feed item count is hardcoded to 50 instead of reading from `site_settings`. |
| AC-7.2 Atom 1.0 at `/atom.xml` | NOT MET | No Atom feed implemented. |
| AC-7.3 Published only, ordered, configurable limit | PARTIAL | Published-only and ordered correctly; limit hardcoded to 50, not database-driven. |
| AC-7.4 Feed items include required fields | PARTIAL | Title, link, guid, pubDate, author, description included. `category` element omitted. |
| AC-7.5 OG meta tags on post pages | PARTIAL | `og:title`, `og:description`, `og:type`, `og:image` set. `og:url`, `article:published_time`, `article:author` are missing from the metadata object. |
| AC-7.6 twitter:card set correctly | PARTIAL | Always set to `summary_large_image` in `generateMetadata` regardless of whether a cover image is present. Should be `summary` when no image. |
| AC-7.7 Canonical URL set | NOT MET | No `alternates: { canonical }` in `generateMetadata`. |
| AC-7.8 Empty feed → valid empty document | MET | When no posts exist the feed renders a valid channel with zero items. |

### Feature 8: Responsive Layout

| AC | Status | Notes |
|----|--------|-------|
| AC-8.1 No horizontal scroll at standard breakpoints | LIKELY MET | Tailwind mobile-first, `max-w-*` constraints. Not verified via Playwright snapshots. |
| AC-8.2 44×44px touch targets | PARTIAL | `ThemeToggle` uses `h-9 w-9` (36×36px) — below the 44px minimum. |
| AC-8.3 Hamburger nav at < 640px | NOT MET | No `NavDrawer` / hamburger menu; links hidden with `hidden sm:inline` leaving no mobile nav. |
| AC-8.4–8.7 | LIKELY MET | No fixed-width elements found; standard Tailwind approach. |

### Feature 9: Dark + Light Mode

| AC | Status | Notes |
|----|--------|-------|
| AC-9.1 No FOWT on first visit | MET | Inline `<head>` script reads `localStorage` and sets `dark` class before paint. |
| AC-9.2 Toggle updates in ≤ 16ms, no reload | MET | Pure CSS class toggle via `classList.add/remove("dark")`. |
| AC-9.3 Persisted in `localStorage['infrablog-theme']` | MET | Correct key used in `ThemeToggle`. |
| AC-9.4 All colors via CSS custom properties | MET | All color values use `rgb(var(--*))` tokens. |
| AC-9.5 WCAG 2.1 AA contrast | NOT VERIFIED | Token values appear compliant by inspection; no automated audit. |
| AC-9.6 Code block themes switch with mode | NOT MET | Syntax highlighting not implemented. |
| AC-9.7 System change reflected via matchMedia | NOT MET | `ThemeToggle` reads system preference once on mount but does not attach a `matchMedia.addEventListener('change', ...)` listener. |

### Feature 10: Admin Dashboard

| AC | Status | Notes |
|----|--------|-------|
| AC-10.1 `/admin/*` → 401 redirect for unauthenticated | FIXED | Admin layout had no auth guard. Fixed with a cookie-based guard (see Fixes Applied). Note: full NextAuth integration is still pending. |
| AC-10.2 Post list with status badge, sorted table | PARTIAL | Dashboard shows recent posts with status badges, but it is not a proper sortable/filterable table — it is a simple sorted list. No dedicated `/admin/posts` page with filter controls. |
| AC-10.3 Server-side sorting | PARTIAL | Sort by `updatedAt` done server-side. No column-header sort controls. |
| AC-10.4 Hard-delete with confirmation modal | PARTIAL | Delete implemented; uses `window.confirm()` (browser dialog) instead of the specified accessible confirmation modal with post title display. |
| AC-10.5 User management page | NOT MET | No `/admin/users` page. |
| AC-10.6 Stats widget | PARTIAL | Shows published, draft, scheduled counts but not "posts this calendar month" (AC-10.6 requirement). |
| AC-10.7 CSRF tokens on mutations | NOT MET | No CSRF tokens sent or validated. |
| AC-10.8 Lighthouse Accessibility ≥ 95 on admin | NOT VERIFIED | Edit form inputs lack `<label>` elements (uses placeholder positioning within wrapping `<label>` only for title/slug — no `id` linkage in edit page). |

---

## Against Architecture

### Monorepo Layout
MET. `apps/web`, `apps/api`, `packages/db`, `packages/ui`, `packages/config` match the
required structure. `pnpm-workspace.yaml` is correct.

### Prisma Schema
PARTIAL. The actual schema diverges from the architecture spec in several notable ways:
- `PostStatus` enum uses uppercase values (`DRAFT`, `PUBLISHED`, `SCHEDULED`) but the
  architecture spec shows lowercase (`draft`, `published`, `scheduled`). This is internally
  consistent but deviates from the spec.
- `UserRole` adds a `READER` variant not in the spec's `Role` enum.
- `AuthorProfile` → `Profile` (name changed). Architecture calls for `displayName`,
  `avatarUrl`, `twitterHandle`, `githubHandle` fields; the implementation uses `bio`,
  `website`, `twitter`, `github` with no display-name field (no `displayName` column).
- **`AuditLog` model is entirely absent** — a significant gap (AC-6.7).
- **`SiteSetting` model is absent** — RSS limit is hardcoded.
- **`Invitation` model is absent** — invitation flow is not implemented.
- `ScheduledPublish` join table added (not in spec) to track cron state — reasonable
  addition, but no ADR documents it.

### API Contract
PARTIAL. Routes follow the `/api/v1/*` prefix convention. However:
- No `DELETE /api/v1/tags/:id` or `DELETE /api/v1/categories/:id`.
- No `GET/PATCH /api/v1/users`, `POST /api/v1/invitations`, `GET/PATCH /api/v1/settings`.
- `/unpublish` endpoint missing.
- Search endpoint uses SQL `LIKE` instead of the specified `websearch_to_tsquery` + GIN FTS.
- Response pagination key is `pagination` (implementation) vs `meta` (spec).

### Background Scheduler
NOT MET. `node-cron` is not in `package.json` and no scheduler is started in `index.ts`.
This is a hard requirement for AC-6.5.

### MDX Pipeline
PARTIAL. `next-mdx-remote` is present but uses the client-side `MDXRemote` from
`next-mdx-remote` (not `next-mdx-remote/rsc`), so MDX rendering requires JavaScript.
`shiki` is installed but unused.

### GitHub Actions CI
NOT MET. No `.github/workflows/` directory or CI workflow file exists.

### Feeds at Root Level
FIXED. Was mounted at `/api/v1/feed/rss.xml`; corrected to `/rss.xml`.

---

## Coding Standards

| Check | Result | Detail |
|-------|--------|--------|
| TypeScript strict mode | MET | `tsconfig.base.json` has `"strict": true`, `"noUncheckedIndexedAccess": true`. |
| No `any` | MET | No explicit `any` found in reviewed files. |
| ESM only | MET | All files use `import`/`export`; `"type": "module"` in all package.json files. |
| No `require()` / `module.exports` | MET | None found. |
| Server Components by default | PARTIAL | `MDXContent` is `"use client"` but requires it because it calls `MDXRemote`. However, switching to `next-mdx-remote/rsc` would eliminate the need. `ThemeToggle` and both admin editor pages legitimately require client. |
| API routes under `/api/v1/*` | MET (after fix) | Feed path fixed to root `/rss.xml` per spec. |
| snake_case DB columns → camelCase code | MET | `@map` directives used throughout. |
| Input validation on API endpoints | PARTIAL | Zod schemas present on POST/PATCH/list endpoints. `DELETE /posts/:id` and `/publish` have no input schema (IDs not validated as non-empty strings). |
| Auth middleware on write endpoints | PARTIAL | `requireAuth` applied to write routes in posts/tags/categories. `authors.ts` has no auth on any route (PATCH not implemented). Admin routes in Next.js had no auth guard (fixed). |
| Error handling with proper HTTP codes | PARTIAL | Main error codes correct; 400 used where 422 required (fixed in schedule); P2002 Prisma errors not caught (would 500 on duplicate slug). |
| Design tokens respected | MET | CSS custom properties, max-widths, radii, font stack all match spec. |
| No secrets committed | MET | `.env.example` contains no real secrets; `.env` not committed. |
| File naming conventions | PARTIAL | Utilities use camelCase (`api.ts`, `types.ts`) — spec says kebab-case. `NavBar.tsx`, `PostCard.tsx` correct PascalCase for components. |

---

## Test Coverage

**BLOCKER.** Zero test files exist anywhere in the codebase. The SDLC policy and CLAUDE.md
explicitly require Vitest unit tests for all logic and Playwright e2e tests for critical paths.
The following were specified as required by the architecture task breakdown and must be
written before this PR can be approved:

- Task 3: middleware validation unit tests, error handler shape
- Task 4: status transitions, validation errors, auth guards, slug uniqueness, concurrency
- Task 6: search empty query, draft exclusion, injection payload
- Task 7: empty feed, item limit, valid RSS 2.0 snapshot
- Task 8: `useTheme` hook, theme toggle persistence, FOWT Playwright test, hamburger nav
- Task 9: pagination, tag filter, search debounce
- Task 10: no-JS render, CLS < 0.1, copy button, draft → 404, Lighthouse CI
- Task 11: unauthenticated redirect, publish flow, delete confirmation
- Task 12: full Playwright smoke suite

---

## Security Review

### Critical (would block production deployment)

1. **Draft post information disclosure** — `GET /api/v1/posts/:slug` returned draft/scheduled
   posts to unauthenticated callers, violating AC-6.2. **Fixed.**

2. **Status filter bypass on post list** — `GET /api/v1/posts?status=DRAFT` returned draft
   listings to unauthenticated callers. **Fixed.**

3. **PII exposure** — `GET /api/v1/authors/:id` included the author's `email` address in the
   public response. **Fixed.**

4. **Admin area unauthenticated** — `/admin` layout had no session guard whatsoever; any user
   could access the dashboard. **Fixed** with a cookie-based placeholder guard. Full NextAuth
   session validation must be completed before production.

5. **API key exposed in client UI** — Both admin editor pages prompt the user for `ADMIN_API_KEY`
   in a password field and send it over the wire in the `Authorization` header from the browser.
   This means the key is visible in browser devtools network tab and is stored in browser state.
   The correct approach is a server-side session (NextAuth) so the key never leaves the server.
   This is a **design-level security issue** that requires proper NextAuth integration.

6. **No Prisma P2002 (unique constraint) handling** — A duplicate-slug `POST /api/v1/posts`
   will cause an unhandled Prisma error that reaches the generic 500 handler. The API contract
   requires a 409 response.

### Non-Critical but Noted

- `CORS` is configured with `origin: true` fallback — in production this should be locked to
  the configured `WEB_ORIGIN` only.
- No rate limiting on any endpoint (invitation token brute-force risk noted in architecture
  §8).
- `window.confirm()` used for delete — does not trap focus and is not accessible.

---

## Nits (Non-Blocking)

1. `estimateReadingMinutes` uses 225 WPM (posts.ts line 18) while the architecture specifies
   200 WPM (§5 Task 9). Minor discrepancy.

2. `ThemeToggle` renders a blank `<span>` placeholder before mount to avoid hydration mismatch.
   This is correct, but it means the toggle appears as an empty box for one frame. A more
   polished approach is to use CSS to show the correct icon server-side based on a
   `color-scheme` media query in a `<noscript>` or `<style>` block.

3. `postcss.config.js` uses CommonJS (`module.exports`) — the project is otherwise full ESM.
   This is permitted by PostCSS's config loader, but is inconsistent.

4. The `packages/ui/src/index.ts` exports a `SummaryPost` type that duplicates `PostSummary`
   in `apps/web/src/lib/types.ts`. These should be consolidated.

5. `deleteAt` / soft-delete is in the architecture's `User` model but not in the implemented
   schema. Revoking access is not possible.

6. `MDXContent.tsx` — the `a` element component opens external links with `target="_blank"`
   but always adds `rel="noreferrer"`. It should be `rel="noopener noreferrer"` for older
   browser compatibility (though modern browsers imply `noopener` with `_blank`).

7. File `postcss.config.js` should be `postcss.config.mjs` for ESM consistency.

8. `apps/web/src/app/admin/posts/new/page.tsx` and `edit/page.tsx` inline a `.input` CSS
   class via a `<style>` block. This should be in `globals.css` or a shared CSS module.

9. The `listPosts` call in `apps/web/src/lib/api.ts` passes `next: { revalidate: 60 }` for
   all requests including the admin dashboard, which has `dynamic = "force-dynamic"`. The
   force-dynamic directive takes precedence, so this is harmless but confusing.

---

## Blockers (Must Fix to Approve)

The following issues must be resolved before this implementation is approved for merge:

**B-1 — Zero tests.** No unit tests (Vitest) or e2e tests (Playwright) exist. The SDLC
policy requires tests for all logic. This is a hard block.

**B-2 — Background scheduler missing.** AC-6.5 requires scheduled posts to auto-publish
within 60 seconds. `node-cron` is not installed or started. Without this, the scheduling
feature is a broken API with no effect.

**B-3 — Duplicate slug not handled (500 instead of 409).** Prisma P2002 errors must be
caught and mapped to 409 Conflict on post creation and update.

**B-4 — MDX not server-rendered.** `MDXContent` uses the client-side `MDXRemote` from
`next-mdx-remote`. Switch to `next-mdx-remote/rsc` + a React Server Component wrapper
to satisfy AC-2.8 and the architecture requirement.

**B-5 — Syntax highlighting not implemented.** `shiki` is installed but never called.
`CodeBlock` is a plain `<pre>` wrapper. AC-5.1–5.6 are all unmet. Integrate
`rehype-pretty-code` or call `shiki` directly in the MDX pipeline.

**B-6 — Atom feed missing.** AC-7.2 requires `/atom.xml`.

**B-7 — No mobile navigation.** AC-8.3 requires a hamburger menu at < 640px. The current
nav hides links below `sm` with no accessible alternative.

**B-8 — Missing admin pages.** `/admin/users` (user management, AC-10.5) and a proper
sortable/filterable `/admin/posts` table (AC-10.2–10.3) are absent.

**B-9 — API key sent from browser.** The admin editor pages send `ADMIN_API_KEY` directly
from the browser. Full NextAuth session integration is required before production deployment.

**B-10 — GitHub Actions CI absent.** No `.github/workflows/` CI configuration. Architecture
§2 lists this as a required component, and the SDLC mandates lint + typecheck on PR.

---

## Fixes Applied

The following critical issues were corrected directly in source files during this review.
Each fix is accompanied by inline code comments referencing the relevant AC or EC.

| # | File | Issue Fixed |
|---|------|-------------|
| F-1 | `apps/api/src/routes/posts.ts` | `GET /api/v1/posts` — unauthenticated callers can no longer pass `status=DRAFT` to see non-published post listings. |
| F-2 | `apps/api/src/routes/posts.ts` | `GET /api/v1/posts/:slug` — now returns 404 for draft/scheduled posts to unauthenticated callers (AC-6.2). |
| F-3 | `apps/api/src/routes/posts.ts` | `POST /api/v1/posts/:id/schedule` — past `scheduledAt` now returns 422 (was 400) per AC-6.4; added EC-7 max-1-year guard. |
| F-4 | `apps/api/src/routes/authors.ts` | `GET /api/v1/authors/:id` — removed `email` from public response to prevent PII exposure. |
| F-5 | `apps/web/src/lib/types.ts` | Removed `email` field from `Author` interface to match the updated API response. |
| F-6 | `apps/api/src/routes/search.ts` | Search now short-circuits with an empty result for queries < 2 characters without hitting the database (AC-4.6). |
| F-7 | `apps/api/src/app.ts` | Feed router remounted at `/` (root) instead of `/api/v1/feed` so feeds are served at `/rss.xml` per architecture spec. |
| F-8 | `apps/web/src/app/layout.tsx` | Footer RSS link corrected from `/api/v1/feed/rss.xml` to `/rss.xml`. |
| F-9 | `apps/web/src/app/admin/layout.tsx` | Added async session guard (`requireAdminSession`) that redirects unauthenticated visitors to `/auth/login` (AC-10.1). Full NextAuth integration remains a follow-up blocker (B-9). |
