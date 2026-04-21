# InfraBlog v1 Core Platform — Technical Design

**Slug:** infrablog-v1-core
**Status:** APPROVED
**Requirements:** docs/requirements/infrablog-v1-core.md
**Date:** 2026-04-19

---

## 1. Summary

This document describes the technical architecture for InfraBlog v1 Core Platform. The
system is a minimalist, high-performance technical blogging platform delivered as a
pnpm monorepo with two deployable applications: a Next.js 14 App Router frontend
(`apps/web`) and a Node.js/Express REST API (`apps/api`), backed by a PostgreSQL
database accessed via Prisma ORM (`packages/db`).

The key architectural decisions resolved here (each requiring an ADR) are:

- **Search:** PostgreSQL full-text search (`tsvector`/`tsquery`) is used in v1.
  It avoids a separate search service, leverages existing infrastructure, supports
  stemming and ranking, and meets the 300ms latency target at 10,000 posts scale.
  Fuse.js is rejected because its client-side manifest degrades at scale.
- **Scheduling:** A cron job running inside the Express API process (using `node-cron`)
  polls for posts whose `scheduled_at <= NOW()` every 30 seconds and flips their
  status to `published`. BullMQ/Redis is deferred to v2; Vercel Cron is rejected
  because it cannot reliably access the private API database.
- **Cover images:** URL-only in v1. S3/R2 direct upload is deferred to v1.1.
- **MDX component allowlist:** `next-mdx-remote` with an explicit component map.
  Arbitrary imports are disallowed at the compiler level.
- **Slug uniqueness:** Globally unique slugs across all authors
  (`infrablog.com/posts/[slug]`). Simpler URL structure; multi-author collisions
  are resolved by appending a short suffix at save time.
- **RSS item limit:** Stored in a `site_settings` table (database-driven), allowing
  admin configuration without a redeploy.
- **i18n readiness:** All user-facing strings are extracted to `messages/en.json`
  from day one as a coding convention, without shipping a second locale.
- **Audit log retention:** No automated retention policy in v1; a follow-up task is
  documented.

---

## 2. Affected Components

| Component | Location | Change Type |
|-----------|----------|-------------|
| Monorepo root | `infrablog/` | New — pnpm workspaces, root tsconfig/eslint |
| Prisma schema + client | `packages/db/` | New |
| Shared UI components | `packages/ui/` | New |
| Shared config | `packages/config/` | New |
| Express API | `apps/api/` | New |
| Next.js frontend | `apps/web/` | New |
| GitHub Actions CI | `.github/workflows/` | New |
| Environment config | `.env.example` | New (no secrets committed) |

**External services:**
- PostgreSQL (Railway/Render managed database)
- Vercel (frontend hosting)
- Railway or Render (API hosting)
- SMTP provider (author invitation emails — Resend or Postmark; ADR required)

---

## 3. Data Model (Prisma Schema)

The full schema lives at `packages/db/prisma/schema.prisma`. All tables use
snake_case columns; Prisma maps them to camelCase in application code via `@map`
and `@@map` directives.

```prisma
// packages/db/prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── Enums ────────────────────────────────────────────────────────────────────

enum Role {
  admin
  author
}

enum PostStatus {
  draft
  scheduled
  published
  unpublished
}

// ─── User / Auth ──────────────────────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime? @map("email_verified")
  name          String?
  image         String?
  role          Role      @default(author)
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  deletedAt     DateTime? @map("deleted_at") // soft-delete for revoke access

  // NextAuth relations
  accounts  Account[]
  sessions  Session[]

  // Blog relations
  profile   AuthorProfile?
  posts     Post[]
  auditLogs AuditLog[]

  @@map("users")
}

// NextAuth required tables
model Account {
  id                String  @id @default(cuid())
  userId            String  @map("user_id")
  type              String
  provider          String
  providerAccountId String  @map("provider_account_id")
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique @map("session_token")
  userId       String   @map("user_id")
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

// ─── Author Profile ───────────────────────────────────────────────────────────

model AuthorProfile {
  id          String  @id @default(cuid())
  userId      String  @unique @map("user_id")
  displayName String  @map("display_name")
  bio         String? @db.Text
  avatarUrl   String? @map("avatar_url")
  twitterHandle String? @map("twitter_handle")
  githubHandle  String? @map("github_handle")
  websiteUrl  String? @map("website_url")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("author_profiles")
}

// ─── Invitation ───────────────────────────────────────────────────────────────

model Invitation {
  id        String    @id @default(cuid())
  email     String
  token     String    @unique
  role      Role      @default(author)
  expiresAt DateTime  @map("expires_at")
  usedAt    DateTime? @map("used_at")
  createdBy String    @map("created_by") // userId of inviting admin
  createdAt DateTime  @default(now()) @map("created_at")

  @@map("invitations")
}

// ─── Content Taxonomy ─────────────────────────────────────────────────────────

model Category {
  id          String  @id @default(cuid())
  name        String  @unique
  slug        String  @unique
  description String? @db.Text
  createdAt   DateTime @default(now()) @map("created_at")

  posts PostCategory[]

  @@map("categories")
}

model Tag {
  id        String   @id @default(cuid())
  name      String   @unique
  slug      String   @unique
  createdAt DateTime @default(now()) @map("created_at")

  posts PostTag[]

  @@map("tags")
}

// ─── Post ─────────────────────────────────────────────────────────────────────

model Post {
  id          String     @id @default(cuid())
  title       String
  slug        String     @unique
  excerpt     String?    @db.Text
  content     String     @db.Text  // raw MDX source
  coverImage  String?    @map("cover_image") // URL only
  status      PostStatus @default(draft)
  publishedAt DateTime?  @map("published_at")
  scheduledAt DateTime?  @map("scheduled_at")
  updatedAt   DateTime   @updatedAt @map("updated_at")
  createdAt   DateTime   @default(now()) @map("created_at")

  // OG / SEO overrides (optional; falls back to title/excerpt/coverImage)
  ogTitle       String? @map("og_title")
  ogDescription String? @map("og_description") @db.Text
  ogImage       String? @map("og_image")

  // RSS inclusion flag (default true for published posts)
  includeInFeed Boolean @default(true) @map("include_in_feed")

  // Concurrency version field (optimistic locking)
  version Int @default(0)

  // Full-text search vector (maintained by DB trigger)
  searchVector Unsupported("tsvector")? @map("search_vector")

  // Relations
  authorId   String        @map("author_id")
  author     User          @relation(fields: [authorId], references: [id])
  tags       PostTag[]
  categories PostCategory[]
  auditLogs  AuditLog[]

  @@index([status, publishedAt(sort: Desc)])
  @@index([authorId])
  @@index([searchVector], type: Gin)
  @@map("posts")
}

// ─── Join Tables ──────────────────────────────────────────────────────────────

model PostTag {
  postId String @map("post_id")
  tagId  String @map("tag_id")

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId],  references: [id], onDelete: Cascade)

  @@id([postId, tagId])
  @@map("post_tags")
}

model PostCategory {
  postId     String @map("post_id")
  categoryId String @map("category_id")

  post     Post     @relation(fields: [postId],     references: [id], onDelete: Cascade)
  category Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  @@id([postId, categoryId])
  @@map("post_categories")
}

// ─── Audit Log ────────────────────────────────────────────────────────────────

model AuditLog {
  id         String   @id @default(cuid())
  userId     String   @map("user_id")
  postId     String?  @map("post_id")
  action     String   // e.g. "status_change", "create", "delete", "role_change"
  fromValue  String?  @map("from_value")
  toValue    String?  @map("to_value")
  metadata   Json?
  createdAt  DateTime @default(now()) @map("created_at")

  user User  @relation(fields: [userId], references: [id])
  post Post? @relation(fields: [postId], references: [id], onDelete: SetNull)

  @@index([postId])
  @@index([userId])
  @@map("audit_logs")
}

// ─── Site Settings ────────────────────────────────────────────────────────────

model SiteSetting {
  key       String   @id
  value     String   @db.Text
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("site_settings")
}
```

### DB Trigger for Full-Text Search

A raw SQL migration creates the `tsvector` update trigger:

```sql
-- packages/db/prisma/migrations/NNNN_add_fts_trigger/migration.sql

CREATE OR REPLACE FUNCTION posts_search_vector_update() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.excerpt, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.content, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER posts_search_vector_trigger
BEFORE INSERT OR UPDATE ON posts
FOR EACH ROW EXECUTE FUNCTION posts_search_vector_update();
```

### Seed Data

`packages/db/prisma/seed.ts` creates:
- One admin user with a profile
- Three example categories (Engineering, Product, Design)
- Five example tags
- Two example published posts with MDX content

---

## 4. API Contract

All endpoints are served by the Express API under the base path `/api/v1/`.
Authentication uses NextAuth.js session cookies forwarded by the Next.js frontend.
The API validates the session JWT on protected routes via middleware.

### Authentication Middleware

```
Authorization: Bearer <nextauth-jwt>
```

All write operations and admin operations require a valid session. Public read
endpoints (post by slug, authors, tags, categories, search, feeds) are unauthenticated.

### 4.1 Posts

#### `GET /api/v1/posts`
List posts. Authenticated admins see all statuses; unauthenticated requests and
authors see only `published` posts.

Query parameters:
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `status` | `draft\|scheduled\|published\|unpublished` | — | Filter by status (admin only) |
| `authorId` | string | — | Filter by author |
| `tag` | string | — | Filter by tag slug |
| `category` | string | — | Filter by category slug |
| `sort` | `date_asc\|date_desc\|updated_desc` | `date_desc` | Sort order |
| `page` | number | `1` | Pagination |
| `limit` | number | `10` | Items per page (max 50) |

Response `200 OK`:
```json
{
  "data": [
    {
      "id": "cuid",
      "title": "...",
      "slug": "...",
      "excerpt": "...",
      "coverImage": "...",
      "status": "published",
      "publishedAt": "2026-04-19T10:00:00Z",
      "scheduledAt": null,
      "author": { "id": "...", "displayName": "...", "avatarUrl": "..." },
      "tags": [{ "id": "...", "name": "...", "slug": "..." }],
      "categories": [{ "id": "...", "name": "...", "slug": "..." }],
      "updatedAt": "2026-04-19T10:00:00Z"
    }
  ],
  "meta": { "total": 42, "page": 1, "limit": 10, "totalPages": 5 }
}
```

#### `POST /api/v1/posts`
Create a new post. Requires authentication.

Request body:
```json
{
  "title": "string (required)",
  "slug": "string (required, unique)",
  "excerpt": "string (optional)",
  "content": "string (MDX source, required)",
  "coverImage": "string (URL, optional)",
  "authorId": "string (required)",
  "tagIds": ["cuid", "..."],
  "categoryIds": ["cuid"],
  "ogTitle": "string (optional)",
  "ogDescription": "string (optional)",
  "ogImage": "string (URL, optional)",
  "includeInFeed": true
}
```

Responses:
- `201 Created` — post object
- `409 Conflict` — duplicate slug
- `422 Unprocessable Entity` — validation failure (missing title/slug, invalid URL, etc.)

#### `GET /api/v1/posts/:slug`
Fetch a single published post by slug. Returns `404` for drafts or non-existent slugs
(never `403`, to avoid leaking slug existence).

Response `200 OK`: full post object including `content` (MDX source).

#### `PATCH /api/v1/posts/:id`
Update post fields. Authors can update only their own posts; admins can update any.
Request body: any subset of `POST /posts` fields plus `version` (required for
optimistic concurrency — if `version` does not match the current DB value, returns
`409 Conflict` with `{ "error": "conflict", "currentVersion": N }`).

#### `DELETE /api/v1/posts/:id`
Hard-delete a post. Admin role required. Returns `204 No Content`.

#### `POST /api/v1/posts/:id/publish`
Transition post to `published` status. Sets `publishedAt` to current UTC if not already
set. Authors can publish only their own posts; admins can publish any.

Response `200 OK`: updated post object.
Error `422`: if post is already published.

#### `POST /api/v1/posts/:id/schedule`
Schedule a post for future publication.

Request body:
```json
{ "scheduledAt": "2026-05-01T09:00:00Z" }
```

Errors:
- `422` if `scheduledAt` is in the past
- `422` if `scheduledAt` is more than 1 year in the future

Response `200 OK`: updated post object with `status: "scheduled"`.

#### `POST /api/v1/posts/:id/unpublish`
Revert a published or scheduled post to `draft`. Cache-invalidation hook fires on
success.

---

### 4.2 Authors

#### `GET /api/v1/authors`
List all active (non-deleted) authors with their profiles.

Response `200 OK`:
```json
{
  "data": [
    {
      "id": "cuid",
      "displayName": "Alice",
      "bio": "...",
      "avatarUrl": "...",
      "twitterHandle": "alice",
      "githubHandle": "alice",
      "postCount": 12
    }
  ]
}
```

#### `GET /api/v1/authors/:id`
Fetch a single author by ID. Includes their published posts (paginated, `page`/`limit`
query params).

#### `PATCH /api/v1/authors/:id`
Update author profile. An author can only update their own profile; admins can update
any. Body: subset of `AuthorProfile` fields.

---

### 4.3 Tags

#### `GET /api/v1/tags`
List all tags with `postCount` of published posts.

#### `POST /api/v1/tags`
Create a new tag. Admin role required.
Body: `{ "name": "string", "slug": "string" }`

#### `DELETE /api/v1/tags/:id`
Delete a tag. Removes all `PostTag` join rows. Admin role required.

---

### 4.4 Categories

#### `GET /api/v1/categories`
List all categories with `postCount`.

#### `POST /api/v1/categories`
Create a new category. Admin role required.
Body: `{ "name": "string", "slug": "string", "description": "string?" }`

#### `DELETE /api/v1/categories/:id`
Delete a category. Admin role required.

---

### 4.5 Search

#### `GET /api/v1/search?q=<query>`

Query parameters:
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `q` | string | — | Search query (min 2 chars) |
| `limit` | number | `10` | Max results (max 20) |
| `page` | number | `1` | Pagination |

- Queries fewer than 2 characters return `{ "data": [], "meta": { "total": 0 } }` immediately
  without hitting the database.
- Scoped to `status = published` only.
- Uses PostgreSQL `websearch_to_tsquery` for safe input parsing (handles operators/quotes).

Response `200 OK`:
```json
{
  "data": [
    {
      "slug": "...",
      "title": "...",
      "excerpt": "...",
      "publishedAt": "...",
      "author": { "displayName": "...", "avatarUrl": "..." },
      "matchedFields": ["title", "excerpt"],
      "rank": 0.87
    }
  ],
  "meta": { "total": 3, "page": 1, "limit": 10 }
}
```

---

### 4.6 Feeds

#### `GET /rss.xml`
Returns RSS 2.0 feed. Served directly from the Express API (or proxied via Next.js
route handler). `Content-Type: application/rss+xml; charset=utf-8`. Item limit read
from `site_settings` key `rss_feed_limit` (default 20). Returns a valid empty document
when no published posts exist.

#### `GET /atom.xml`
Returns Atom 1.0 feed. Same item limit as RSS.

---

### 4.7 Users / Invitations (Admin)

#### `GET /api/v1/users`
List all users with role, email, join date, post count. Admin only.

#### `PATCH /api/v1/users/:id`
Update user role or soft-delete (revoke access). Admin only.
Body: `{ "role": "admin|author" }` or `{ "deletedAt": "ISO8601" }`.

#### `POST /api/v1/invitations`
Send an invitation email. Admin only.
Body: `{ "email": "string", "role": "admin|author" }`.
Creates an `Invitation` record with a 72-hour expiry. Sends email via SMTP provider.

#### `POST /api/v1/invitations/accept`
Accept an invitation. Public endpoint.
Body: `{ "token": "string", "name": "string", "password": "string?" }`.
Marks invitation as used, creates `User` + `AuthorProfile`, creates NextAuth account.

---

### 4.8 Site Settings (Admin)

#### `GET /api/v1/settings`
Return all site settings as a key-value map. Admin only.

#### `PATCH /api/v1/settings`
Bulk-update settings. Admin only.
Body: `{ "rss_feed_limit": "20", "site_name": "My Blog", "og_default_image": "..." }`

---

### Error Response Envelope

All errors follow this shape:
```json
{
  "error": "conflict",
  "message": "A post with this slug already exists.",
  "field": "slug"
}
```

HTTP status codes: `400` Bad Request, `401` Unauthorized, `403` Forbidden,
`404` Not Found, `409` Conflict, `413` Payload Too Large, `422` Unprocessable Entity,
`500` Internal Server Error.

---

## 5. Frontend Architecture

### 5.1 Monorepo Package Boundaries

```
apps/web/                   # Next.js 14 App Router
  app/                      # Routes, layouts, pages
  components/               # Page-local components
  lib/                      # Data fetching, MDX processing, utils
  public/                   # Static assets

packages/ui/                # Shared design system components
  src/
    components/             # Button, Card, Badge, Input, ...
    primitives/             # Base HTML wrappers with design tokens
  package.json

packages/config/
  tsconfig.base.json
  eslint.config.base.mjs
  tailwind.config.base.ts
```

### 5.2 Route Map

All routes are under `apps/web/app/`.

```
app/
├── layout.tsx                        # Root layout (fonts, theme provider, nav)
├── page.tsx                          # / — Homepage post list
├── posts/
│   └── [slug]/
│       └── page.tsx                  # /posts/[slug] — Reader view
├── authors/
│   └── [id]/
│       └── page.tsx                  # /authors/[id] — Author profile
├── tags/
│   └── [slug]/
│       └── page.tsx                  # /tags/[slug] — Tag listing
├── categories/
│   └── [slug]/
│       └── page.tsx                  # /categories/[slug] — Category listing
├── search/
│   └── page.tsx                      # /search — Search results page
├── admin/
│   ├── layout.tsx                    # Admin shell layout (auth guard)
│   ├── page.tsx                      # /admin — Dashboard home (stats widget)
│   ├── posts/
│   │   ├── page.tsx                  # /admin/posts — Post list (table)
│   │   ├── new/
│   │   │   └── page.tsx              # /admin/posts/new — MDX editor
│   │   └── [id]/
│   │       └── edit/
│   │           └── page.tsx          # /admin/posts/[id]/edit — MDX editor
│   └── users/
│       └── page.tsx                  # /admin/users — User management
├── auth/
│   └── [...nextauth]/
│       └── route.ts                  # NextAuth.js handler
└── api/
    └── [...proxy]/
        └── route.ts                  # Optional: thin proxy to Express API
```

### 5.3 Rendering Strategy per Route

| Route | Strategy | Rationale |
|-------|----------|-----------|
| `/` | ISR (revalidate: 60s) | Post list changes infrequently; fast TTFB |
| `/posts/[slug]` | ISR (revalidate: 60s) | Published content is stable; cache busted on unpublish |
| `/authors/[id]` | ISR (revalidate: 300s) | Profile data rarely changes |
| `/tags/[slug]`, `/categories/[slug]` | ISR (revalidate: 120s) | Taxonomy pages |
| `/search` | SSR | Query-string-dependent, cannot be cached statically |
| `/admin/*` | SSR (no cache) | Always fresh, session-protected |
| `/rss.xml`, `/atom.xml` | Route Handler (SSR) | Always up-to-date |

ISR cache is invalidated via `revalidatePath()` called from a Server Action or webhook
when a post status changes (publish, unpublish).

### 5.4 Dark / Light Mode

Theme switching is implemented with CSS custom properties and an inlined `<head>` script
that reads `localStorage['infrablog-theme']` before first paint to eliminate FOWT.

```
packages/ui/src/theme/
  tokens.css          # --color-bg, --color-text, --color-surface, --color-accent, ...
  theme-script.ts     # Inline script content (stringified, injected via dangerouslySetInnerHTML)
```

The root `layout.tsx` injects the theme script and applies `data-theme="light|dark"` on
`<html>`. A `ThemeProvider` client component (in `packages/ui`) listens to `matchMedia`
for system changes and exposes a `useTheme()` hook.

CSS custom property tokens (light / dark):
```css
:root[data-theme="light"] {
  --color-bg: #FAFAFA;
  --color-text: #0A0A0A;
  --color-surface: #FFFFFF;
  --color-surface-raised: #F0F0F0;
  --color-border: #E5E5E5;
  --color-accent: #4F46E5; /* indigo-600 */
  --color-muted: #6B7280;
}

:root[data-theme="dark"] {
  --color-bg: #0A0A0A;
  --color-text: #FAFAFA;
  --color-surface: #111111;
  --color-surface-raised: #1A1A1A;
  --color-border: #2A2A2A;
  --color-accent: #818CF8; /* indigo-400 */
  --color-muted: #9CA3AF;
}
```

### 5.5 Typography Setup

Fonts are loaded via `next/font` for zero-CLS behavior:
- `Inter` → CSS variable `--font-inter`
- `Source_Serif_4` → CSS variable `--font-serif`
- `Geist_Mono` → CSS variable `--font-mono`

### 5.6 MDX Rendering Pipeline

Posts are stored as raw MDX source in the database. The reader page renders them
server-side using `next-mdx-remote/rsc` with a fixed component map:

```typescript
// apps/web/lib/mdx-components.ts
import { CodeBlock } from '@infrablog/ui';
import { Callout } from '@infrablog/ui';

export const mdxComponents = {
  pre: CodeBlock,         // syntax highlight + copy button
  Callout,               // info/warning/danger callout box
  // Additional allowlisted components added here only
};
```

Syntax highlighting is performed server-side using `shiki` with `github-light` and
`github-dark` themes. The `CodeBlock` component emits a `data-theme` attribute consumed
by CSS to switch palettes without re-rendering.

### 5.7 Key Shared Components (`packages/ui`)

| Component | Description |
|-----------|-------------|
| `Button` | Primary/secondary/destructive variants; accent color; 44px min touch target |
| `Badge` | Status badge (Draft/Scheduled/Published/Unpublished); color + icon + text |
| `Card` | Post card with hover state; 12px radius |
| `Input` | Labeled text input; 4px radius |
| `Modal` | Accessible dialog with focus trap; used for delete confirmation |
| `CodeBlock` | Syntax-highlighted `<pre>` with copy button and language label |
| `ThemeToggle` | Sun/moon icon button; 200ms rotation animation |
| `Pagination` | Accessible prev/next + page number controls |
| `Avatar` | Image with fallback to initials placeholder |
| `NavDrawer` | Mobile hamburger menu; full-height slide-over with overlay |

### 5.8 Admin Editor

The MDX editor (`/admin/posts/new`, `/admin/posts/[id]/edit`) is a `"use client"`
component using **CodeMirror 6** for the source pane. CodeMirror is chosen over Monaco
for its smaller bundle size and better mobile support.

Editor architecture:
- Left pane: CodeMirror 6 with `@codemirror/lang-markdown` extension, InfraBlog theme
- Right pane: `next-mdx-remote` preview rendered in an `<iframe>` or sandboxed `<div>`
  via a debounced (500ms) server action call
- Auto-save: `setInterval(30000)` calls `PATCH /api/v1/posts/:id`; uses `localStorage`
  fallback per AC-1.8
- Toolbar: Publish button (accent, top-right) with confirmation popover; Schedule
  date-time picker; Status indicator

### 5.9 Metadata and OG Tags

Each post page exports a `generateMetadata()` function:

```typescript
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await fetchPost(params.slug);
  return {
    title: post.ogTitle ?? post.title,
    description: post.ogDescription ?? post.excerpt,
    openGraph: {
      title: post.ogTitle ?? post.title,
      description: post.ogDescription ?? post.excerpt,
      url: `${siteUrl}/posts/${post.slug}`,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author.displayName],
      images: post.ogImage ?? post.coverImage ?? defaultOgImage,
    },
    twitter: {
      card: (post.ogImage ?? post.coverImage) ? 'summary_large_image' : 'summary',
    },
    alternates: { canonical: `${siteUrl}/posts/${post.slug}` },
  };
}
```

---

## 6. Third-Party Dependencies

All new dependencies require an ADR entry before being added to the codebase.

| Package | Location | Justification |
|---------|----------|---------------|
| `next-mdx-remote` | `apps/web` | Server-side MDX rendering with explicit component map; prevents arbitrary JSX imports |
| `shiki` | `apps/web` | Server-side syntax highlighting; zero client JS; dual-theme support |
| `@codemirror/...` (core, lang-markdown, view) | `apps/web` | Lightweight, mobile-friendly code editor; smaller than Monaco |
| `node-cron` | `apps/api` | Lightweight in-process cron for scheduled post publishing; no additional infrastructure required in v1 |
| `zod` | `apps/api`, `apps/web` | Runtime schema validation for API request bodies and env vars |
| `resend` (or `@sendgrid/mail`) | `apps/api` | Transactional email for author invitations (ADR to select provider) |
| `nanoid` | `apps/api` | Cryptographically secure token generation for invitation links |
| `feed` | `apps/api` | RSS 2.0 + Atom 1.0 XML generation; well-maintained, minimal |
| `@prisma/client` | `packages/db` | ORM per tech stack |
| `next-auth` | `apps/web`, `apps/api` | Auth per tech stack |

**Deliberately excluded:**
- Redis / BullMQ — deferred to v2 for scheduling reliability
- Fuse.js — rejected in favor of PostgreSQL FTS
- `react-query` / `swr` — Next.js Server Components + Route Handlers handle data fetching without a client-side cache layer; admin client components use native `fetch` with revalidation

---

## 7. Task Breakdown

Tasks are ordered by dependency. Each task is independently reviewable and mergeable.

### Task 1 — Monorepo Setup
**Branch:** `chore/monorepo-setup`

- Initialize `pnpm-workspace.yaml` listing `apps/*` and `packages/*`
- Create `packages/config/` with shared `tsconfig.base.json` (strict mode, ESM target),
  `eslint.config.base.mjs` (TypeScript strict, import/no-commonjs rules)
- Create `packages/ui/` scaffold (empty component stubs, `package.json`)
- Create `packages/db/` scaffold (`package.json`, empty `prisma/` dir)
- Root `package.json` with `pnpm` scripts: `build`, `lint`, `test`, `typecheck`
- `.env.example` with all required env var names (no values)
- GitHub Actions CI workflow: lint + typecheck on PR

**Acceptance:** `pnpm install` succeeds; `pnpm lint` and `pnpm typecheck` pass on empty scaffold.

---

### Task 2 — Prisma Schema + Initial Migration
**Branch:** `feat/prisma-schema`

- Write `packages/db/prisma/schema.prisma` as designed in Section 3
- Run `prisma migrate dev --name init` to produce migration SQL
- Write raw SQL migration for FTS trigger (Section 3)
- Write `packages/db/prisma/seed.ts`
- Export typed `PrismaClient` singleton from `packages/db/src/client.ts`
- Unit tests (Vitest): seed script runs without error against a test database

**Acceptance:** `prisma migrate dev` succeeds; seed populates expected rows; Prisma
client types are importable from `@infrablog/db`.

---

### Task 3 — Express API Skeleton + Auth Middleware
**Branch:** `feat/api-skeleton`

- Scaffold `apps/api/` with ESM TypeScript, `tsup` build
- Express app with versioned router at `/api/v1/`
- `zod`-based request validation middleware factory
- Session JWT verification middleware (validates NextAuth JWT using shared secret)
- Role-guard middleware (`requireRole('admin')`, `requireRole('author')`)
- Health check: `GET /health` → `{ "status": "ok" }`
- Error handler middleware (formats errors as the envelope from Section 4)
- Unit tests: middleware validation, error handler shape

**Acceptance:** API boots; health check returns 200; invalid JWT returns 401.

---

### Task 4 — Posts CRUD Endpoints
**Branch:** `feat/posts-crud`

- Implement all `POST/GET/PATCH/DELETE /api/v1/posts` routes (Section 4.1)
- Implement `POST /api/v1/posts/:id/publish`, `/schedule`, `/unpublish`
- Implement `node-cron` job: every 30s, query posts where `status = scheduled` and
  `scheduled_at <= NOW()`, transition to `published`, write to `audit_log`
- Implement optimistic concurrency check on PATCH (version field)
- Implement audit log writes on all status transitions
- Unit tests (Vitest): all status transitions, validation errors, auth guards,
  slug uniqueness, concurrent edit conflict

**Acceptance:** All post endpoints pass unit tests; scheduler publishes a seeded
scheduled post within 60 seconds.

---

### Task 5 — Authors, Tags, Categories Endpoints
**Branch:** `feat/taxonomy-endpoints`

- Implement `GET/PATCH /api/v1/authors` and `/authors/:id`
- Implement `GET/POST/DELETE /api/v1/tags`
- Implement `GET/POST/DELETE /api/v1/categories`
- Implement `POST /api/v1/invitations` and `POST /api/v1/invitations/accept`
- Implement `GET/PATCH /api/v1/users`
- Implement email sending for invitations via configured SMTP provider
- Unit tests: invitation expiry, duplicate invite handling, role guard on user management,
  avatar URL fallback behavior (AC-3.7)

**Acceptance:** All endpoints return correct shapes; invitation flow creates a user on accept.

---

### Task 6 — Search Endpoint
**Branch:** `feat/search-endpoint`

- Implement `GET /api/v1/search?q=` using `websearch_to_tsquery` + `ts_rank_cd`
- Short-circuit for queries < 2 chars (no DB call)
- Return `matchedFields` array (detect by inspecting which weight column matches)
- Unit tests: empty query, SQL-injection payload (parameterized query), zero results,
  draft post exclusion
- Performance test: 10,000-post dataset query completes in < 300ms (CI benchmark)

**Acceptance:** Search returns ranked results; drafts never appear; injection payloads
return safe empty results.

---

### Task 7 — RSS + OG Metadata + Site Settings
**Branch:** `feat/feeds-and-og`

- Implement `GET /api/v1/rss.xml` using `feed` package (RSS 2.0)
- Implement `GET /api/v1/atom.xml` (Atom 1.0)
- Feed item limit read from `site_settings` key `rss_feed_limit`
- Implement `GET/PATCH /api/v1/settings`
- Seed default `site_settings` rows in `packages/db/prisma/seed.ts`
- Unit tests: empty feed, item limit, cover image fallback (EC-12), Accept header ignored
  (EC-13), W3C Feed Validator schema check via snapshot test

**Acceptance:** `/rss.xml` parses as valid RSS 2.0; item count respects settings; empty
feed returns valid document.

---

### Task 8 — Next.js App Shell
**Branch:** `feat/web-shell`

- Scaffold `apps/web/` with Next.js 14 App Router, TypeScript strict, Tailwind CSS
- Apply `packages/config` tsconfig and eslint
- Set up `next/font` for Inter, Source Serif 4, Geist Mono
- Implement CSS custom property tokens (`tokens.css`)
- Implement theme script (inline `<head>`, `localStorage` read, `data-theme` on `<html>`)
- Implement `ThemeProvider` client component + `useTheme()` hook
- Implement root `layout.tsx`: nav bar, `ThemeToggle`, mobile `NavDrawer`, footer
- Implement `NavDrawer` with focus trap and Escape key handling
- Configure Tailwind with design system constants (colors as CSS variable references,
  spacing, radius, max-width)
- Unit tests (Vitest): `useTheme` hook, theme toggle preference persistence
- Playwright test: FOWT check (forced dark + light preference), hamburger menu keyboard nav

**Acceptance:** App boots; dark/light toggle works; no FOWT; nav collapses at 640px.

---

### Task 9 — Homepage + Post List Component
**Branch:** `feat/homepage`

- Implement `app/page.tsx` — ISR homepage fetching published posts
- Implement `PostCard` component (title, author avatar, date, reading time, excerpt,
  tags)
- Implement `app/authors/[id]/page.tsx` — author profile
- Implement `app/tags/[slug]/page.tsx` and `app/categories/[slug]/page.tsx`
- Implement `Pagination` component
- Implement `app/search/page.tsx` (SSR) with debounced client input and result list
- Reading time utility: `Math.ceil(wordCount / 200)` in `apps/web/lib/reading-time.ts`
- Empty-state components for zero posts, zero search results
- Lighthouse CI check: Performance + Accessibility ≥ 95 on homepage
- Playwright test: pagination, tag filter navigation, search debounce

**Acceptance:** Homepage renders post list; search returns results; Lighthouse ≥ 95.

---

### Task 10 — Post Reader Page (MDX + Syntax Highlight)
**Branch:** `feat/post-reader`

- Implement `app/posts/[slug]/page.tsx` with ISR
- Implement `generateMetadata()` for OG tags (Section 5.9)
- Integrate `next-mdx-remote/rsc` with `mdxComponents` map
- Implement `CodeBlock` component: `shiki` server-side highlight, language label,
  copy-to-clipboard button (keyboard accessible)
- Implement `Avatar` with initials fallback
- Implement `<link rel="canonical">` and RSS autodiscovery `<link>` in head
- CSS: article typography styles (line-height, font-size, heading hierarchy)
- Playwright tests: no-JS render (AC-2.8), CLS < 0.1, copy button keyboard access,
  unrecognized language renders as plain text (AC-5.7), draft slug returns 404
- Lighthouse CI: Performance + Accessibility ≥ 95 on post page

**Acceptance:** MDX renders correctly; code blocks highlight server-side; copy works;
Lighthouse ≥ 95; draft → 404.

---

### Task 11 — Admin Dashboard + Post Management
**Branch:** `feat/admin`

- Implement `app/admin/layout.tsx` with NextAuth session guard (redirect to login if
  unauthenticated)
- Implement `app/admin/page.tsx` — stats widget (total, published, scheduled, monthly)
- Implement `app/admin/posts/page.tsx` — sortable/filterable post table with server-side
  sort, status badges, delete confirmation modal
- Implement `app/admin/posts/new/page.tsx` and `app/admin/posts/[id]/edit/page.tsx` —
  CodeMirror 6 MDX editor with split preview, auto-save, publish popover, schedule
  date-time picker
- Implement `app/admin/users/page.tsx` — user list, role change, revoke access
- Implement auto-save with `localStorage` fallback (AC-1.8) and "Session expired" modal
  (EC-2)
- CSRF token header on all mutation requests
- Playwright tests: unauthenticated redirect, publish flow, delete confirmation, author
  cannot edit another's post, sorting/filtering

**Acceptance:** Admin area is auth-protected; CRUD operations work; editor auto-saves;
Lighthouse Accessibility ≥ 95 on admin pages.

---

### Task 12 — Playwright E2E Smoke Tests
**Branch:** `feat/e2e-smoke`

- Configure Playwright with `apps/web` base URL; CI runs against preview deployment
- Smoke test suite covering:
  1. Homepage renders post list
  2. Reader page loads, MDX renders, code block copy works
  3. Search returns results; empty query shows no results
  4. Author profile shows posts
  5. Tag / category filter pages
  6. RSS feed is valid XML
  7. Dark/light toggle persists across navigation
  8. Admin login → post list → create post → publish → visible on homepage
  9. Schedule a post → verify status badge
  10. Responsive snapshots at 360px, 768px, 1440px (no horizontal overflow)
  11. Keyboard-only navigation: mobile nav open/close, copy button
  12. `prefers-reduced-motion` — transitions are suppressed

**Acceptance:** All 12 smoke tests pass in CI on a seeded database; no flaky retries
required.

---

## 8. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| MDX arbitrary code execution via uncontrolled imports | Medium | High | `next-mdx-remote` with explicit component map; no dynamic `import()` in MDX allowed; server-side compilation only |
| Scheduler drift during API restarts (EC-6) | Medium | Medium | On startup, cron job immediately queries for overdue posts and publishes them before starting the interval |
| Search performance degrades beyond 10,000 posts | Low (v1) | Medium | GIN index on `search_vector`; `websearch_to_tsquery` avoids full sequential scans; plan to move to Typesense in v2 if needed |
| FOWT on first visit despite inline theme script | Low | Low | Script runs synchronously before React hydration; tested in Playwright with forced `prefers-color-scheme`; `color-scheme` CSS property set on `<html>` |
| Optimistic concurrency conflicts in multi-admin scenarios (EC-3) | Low | Low | Version field checked on PATCH; 409 returned with current version; UI warns user and shows diff (v2 feature) |
| Invitation token brute-force | Low | Medium | `nanoid(32)` tokens; single-use (marked `usedAt` on accept); 72-hour expiry; rate limit invitation accept endpoint (10 req/min) |
| ISR cache not invalidated promptly after unpublish | Low | Medium | `revalidatePath()` called synchronously on status change; 5-second worst-case window acceptable per AC-6.6 |
| CLS from web font loading | Medium | Medium | `next/font` with `display: swap` and `size-adjust`; explicit `height`/`width` on all `<img>` tags; tested in Lighthouse CI |

---

## 9. Out of Scope

The following are explicitly excluded from v1 and must not be implemented without a
new requirements + architecture cycle:

- Drag-and-drop page builder or visual WYSIWYG editor
- Paid content, paywalls, or subscription billing
- Comments or reader community features
- Multi-tenant SaaS (multiple publications per instance)
- Native mobile applications (iOS / Android)
- Email newsletter delivery or digest subscriptions
- Analytics dashboards beyond the basic stats widget
- Real-time collaborative editing (OT/CRDT)
- Media asset CDN management or image transformation pipeline
- Direct file uploads for cover images or avatars (URL-only in v1)
- Internationalization (second locale); strings are extracted but only `en` is shipped
- Audit log automated retention/cleanup policy (documented as a follow-up task)
- BullMQ/Redis job queue (deferred to v2 for scheduling reliability)
- External search service (Typesense, Algolia); PostgreSQL FTS is sufficient for v1
