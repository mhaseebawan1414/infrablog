# InfraBlog v1 Core Platform

**Slug:** infrablog-v1-core
**Status:** APPROVED
**Author:** analyst
**Date:** 2026-04-19

---

## 1. Problem Statement

Engineers, founders, and technical writers currently face an uncomfortable tradeoff: polished
hosted platforms (Substack, Medium) lock content behind opaque algorithms and impose rigid
design constraints, while self-hosted solutions (raw WordPress, Jekyll) demand significant
DevOps effort and produce mediocre default reading experiences. Neither option delivers the
combination of developer ergonomics, typographic quality, and ownership that this audience
expects.

InfraBlog v1 solves this by providing a self-hostable, minimalist publishing platform that
feels as refined as Vercel or Stripe Press, ships with an ergonomic MDX authoring workflow,
and hits Lighthouse ≥ 95 on every page — without requiring a designer or a dedicated ops team.

The v1 build encompasses the full core feature set required for a production-ready launch:
post authoring, a typography-first reader UI, author management, content organization,
syntax-highlighted code, a full editorial workflow, metadata and feeds, responsiveness,
dark/light theming, and an admin dashboard.

---

## 2. Goals

1. **Ship a production-ready publishing platform** covering all 10 core feature areas with no
   critical gaps.
2. **Hit performance targets** — Lighthouse ≥ 95 for Performance, Accessibility, Best
   Practices, and SEO on every public-facing page.
3. **Support the full editorial lifecycle** from draft creation through scheduled publishing
   for multi-author teams.
4. **Deliver a reading experience** that prioritizes typography, whitespace, and content over
   chrome, earning a sub-500ms LCP on representative hardware.
5. **Ensure full responsiveness** from 360px viewport width upward, with no horizontal
   overflow or broken layouts at any supported breakpoint.
6. **Provide accurate Open Graph and RSS metadata** so posts are shareable on social
   platforms and consumable in feed readers out of the box.
7. **Support system-aware dark and light modes** with zero flash-of-wrong-theme (FOWT).
8. **Expose a secure admin dashboard** that allows non-technical authors to manage posts,
   drafts, and profiles without touching code.
9. **Maintain WCAG 2.1 AA accessibility** across all UI surfaces.
10. **Establish a tested, reviewable codebase** with Vitest unit coverage and Playwright e2e
    coverage for all critical user paths.

---

## 3. Non-Goals

- **v1 does not include** a visual drag-and-drop page builder; MDX is the sole authoring
  surface.
- **v1 does not include** paid content, subscription billing, or a paywall.
- **v1 does not include** comments or a reader community feature.
- **v1 does not include** multi-tenant SaaS (one InfraBlog instance = one publication).
- **v1 does not include** a mobile native app (iOS/Android); the responsive web UI is the
  only mobile surface.
- **v1 does not include** email newsletters or digest delivery.
- **v1 does not include** analytics dashboards beyond basic post counts; third-party analytics
  (e.g., Plausible script injection) is out of scope.
- **v1 does not include** real-time collaborative editing; concurrent edit conflicts are
  handled by last-write-wins with a warning, not OT/CRDT.
- **v1 does not include** media asset CDN management; images are referenced by URL or
  uploaded to a simple local/S3 store with no transformations.
- **v1 does not include** internationalization (i18n); the UI is English-only.

---

## 4. User Stories

### 4.1 Markdown/MDX Post Authoring

**US-01** — As an author, I want to write posts in MDX so that I can embed React components
and use standard Markdown syntax in the same file without switching tools.

**US-02** — As an author, I want a web-based editor with a split live-preview pane so that I
can see how my MDX renders as I type, without needing a local dev environment.

**US-03** — As an author, I want front-matter fields (title, slug, excerpt, cover image URL,
author, tags, category, published date, status) so that I can control all post metadata from
the same file.

**US-04** — As an author, I want the editor to auto-save a draft every 30 seconds so that I
do not lose work on an unexpected browser close or network drop.

### 4.2 Clean Reader UI / Typography-First Layout

**US-05** — As a reader, I want articles to display in a single-column layout capped at
680px with generous line-height and Inter/Source Serif Pro typefaces so that long-form reading
is comfortable on any screen.

**US-06** — As a reader, I want an estimated reading time displayed near the post title so
that I can decide whether to read now or save for later.

**US-07** — As a reader, I want the article page to load with no visible layout shift
(CLS < 0.1) so that the page feels stable and does not jolt me as fonts or images load.

### 4.3 Author Profiles + Multi-Author Support

**US-08** — As an author, I want a public profile page (name, avatar, bio, social links,
post list) so that readers can discover all my writing in one place.

**US-09** — As an admin, I want to invite additional authors by email so that I can run a
multi-author publication without sharing a single account.

**US-10** — As a reader, I want each post to display the author's name and avatar with a link
to their profile so that I can learn who wrote an article and find more of their work.

**US-11** — As an author, I want to edit my own profile (display name, bio, avatar URL,
Twitter/X handle, GitHub handle) from the admin area so that my public identity stays current.

### 4.4 Tags, Categories, Search

**US-12** — As an author, I want to assign one category and multiple tags to a post so that
content can be organized in a hierarchy (broad category, specific tags).

**US-13** — As a reader, I want to click a tag or category and see a paginated list of all
published posts with that label so that I can find related content easily.

**US-14** — As a reader, I want a search input that returns results in real time (debounced,
≤ 300ms perceived latency) matching post title, excerpt, and tag so that I can locate
specific content quickly.

**US-15** — As a reader, I want search results to show post title, author, date, and a
highlighted excerpt snippet so that I can assess relevance before clicking.

### 4.5 Syntax-Highlighted Code Blocks

**US-16** — As a reader, I want fenced code blocks to render with syntax highlighting using
Geist Mono at a legible size (14px/1.6 line-height) and a language label so that code is
easy to read and differentiated from prose.

**US-17** — As a reader, I want a "copy to clipboard" button on every code block so that I
can copy snippets without manually selecting text.

**US-18** — As an author, I want to specify the language identifier in the fence (e.g.,
` ```typescript `) and have it reflected in the language label and highlighting theme so that
the correct syntax rules are applied.

### 4.6 Draft / Publish / Schedule Workflow

**US-19** — As an author, I want to save a post as a draft that is invisible to readers so
that I can work iteratively before going public.

**US-20** — As an author, I want to publish a post immediately with a single action so that
going live requires minimal friction.

**US-21** — As an author, I want to schedule a post to publish at a future UTC date/time so
that I can plan a content calendar without being online at the moment of publication.

**US-22** — As an author, I want to unpublish (revert to draft) a live post so that I can
retract content that needs correction without permanently deleting it.

**US-23** — As an admin, I want to see the status (Draft, Scheduled, Published, Unpublished)
of every post in the dashboard post list so that I have a clear view of the publication queue.

### 4.7 RSS Feed + Open Graph Metadata

**US-24** — As a reader, I want a valid RSS 2.0 feed at `/rss.xml` (and Atom at `/atom.xml`)
so that I can subscribe in any feed reader and receive new posts automatically.

**US-25** — As an author, I want each post to have correct Open Graph tags (`og:title`,
`og:description`, `og:image`, `og:url`, `og:type`, `article:published_time`,
`article:author`) so that social shares render rich previews on Twitter/X, LinkedIn, and
Slack.

**US-26** — As an author, I want a `twitter:card` meta tag set to `summary_large_image` when
a cover image is present so that Twitter/X shows a large image preview.

**US-27** — As a site operator, I want the feeds to include only published posts, ordered by
published date descending, with a configurable item limit (default 20) so that the feed stays
fresh and performant.

### 4.8 Responsive Down to 360px

**US-28** — As a reader on a small phone (360px viewport), I want all pages to be fully
usable with no horizontal scroll, no clipped text, and no overlapping elements so that the
platform works on entry-level devices.

**US-29** — As a reader on a tablet (768px viewport), I want the layout to adapt gracefully
(sidebar collapses, article body scales) so that the reading experience feels native to the
device rather than a shrunken desktop.

**US-30** — As a reader, I want touch targets (buttons, links) to be at least 44x44px on
mobile so that the UI is easy to interact with on a touchscreen.

### 4.9 Dark + Light Mode (System-Aware)

**US-31** — As a reader, I want the site to default to my OS color scheme preference
(dark/light) with no flash of the wrong theme so that the initial render matches my
environment.

**US-32** — As a reader, I want a manual toggle to override the system preference and persist
my choice in `localStorage` so that I can read in my preferred mode regardless of system
settings.

**US-33** — As a reader, I want code blocks, images, and all UI surfaces to respect the
active theme so that no element looks out of place in either mode.

### 4.10 Admin Dashboard

**US-34** — As an admin, I want a protected `/admin` area (authenticated via NextAuth.js)
where I can create, edit, delete, and manage the status of all posts so that I can run the
publication without touching the database directly.

**US-35** — As an admin, I want a post list view with sorting (by date, status, author) and
filtering (by status, tag, category) so that I can navigate a large backlog efficiently.

**US-36** — As an admin, I want a user management page to invite authors, revoke access, and
change roles (admin / author) so that team access is governed without a separate tool.

**US-37** — As an admin, I want a basic stats widget (total posts, total published, posts this
month) on the dashboard home so that I have a quick pulse on publication activity.

---

## 5. Acceptance Criteria

### Feature 1: MDX Post Authoring

**AC-1.1** The editor accepts valid MDX (Markdown + JSX) and renders a live preview within
500ms of the last keystroke (debounced).

**AC-1.2** Front-matter fields — `title`, `slug`, `excerpt`, `coverImage`, `authorId`,
`tags` (array), `category`, `publishedAt` (ISO 8601), `status` — are all parsed and
persisted to the database on save.

**AC-1.3** Submitting a post with a missing `title` or `slug` field returns a 422 validation
error; the editor displays the error inline adjacent to the offending field.

**AC-1.4** A duplicate `slug` within the same publication returns a 409 conflict error; the
editor prompts the author to choose a different slug.

**AC-1.5** Auto-save fires every 30 seconds when content has changed; a non-intrusive "Saved"
indicator appears and disappears within 2 seconds.

**AC-1.6** If auto-save fails (network error), the editor shows a persistent "Save failed —
retrying" banner until the next successful save.

**AC-1.7** MDX rendering errors (invalid JSX syntax) are surfaced as an inline parse error in
the preview pane without crashing the editor.

**AC-1.8** The editor preserves unsaved changes in `localStorage` as a fallback so that a
hard browser refresh recovers the last unsaved state.

### Feature 2: Reader UI / Typography

**AC-2.1** The article body renders within a container with `max-width: 680px`, centered,
with a minimum horizontal padding of 16px on viewports below 680px.

**AC-2.2** Body text uses Inter (UI) or Source Serif Pro (long-form variant) at 18px/1.75
line-height on desktop, 16px/1.7 on mobile.

**AC-2.3** Headings follow a clear hierarchy (h1 > h2 > h3) with visually distinct sizes and
weights using the Inter typeface.

**AC-2.4** Lighthouse Accessibility score is ≥ 95 on the article page (verified via automated
CI audit).

**AC-2.5** Cumulative Layout Shift (CLS) is < 0.1 on the article page with fonts loaded from
the same origin or with `font-display: swap` and explicit `size-adjust`.

**AC-2.6** Largest Contentful Paint (LCP) is < 2.5 seconds on a simulated mid-range mobile
connection (Lighthouse mobile preset).

**AC-2.7** Estimated reading time (calculated at ~200 words/minute) is displayed beneath the
post title, e.g., "5 min read".

**AC-2.8** The post page renders correctly with no JavaScript enabled (Server Component
output is the complete document).

### Feature 3: Author Profiles + Multi-Author

**AC-3.1** Each published post displays the author's avatar, display name, and a link to
their profile page (`/authors/[slug]`).

**AC-3.2** The author profile page lists all published posts by that author in reverse
chronological order, paginated at 10 per page.

**AC-3.3** An admin can send an invitation email to a new author; the invitation link is
single-use and expires after 72 hours.

**AC-3.4** An invited author who clicks an expired link is shown a clear error message and
offered the option to request a new invitation.

**AC-3.5** An author can update their own profile fields (name, bio, avatar URL, social
handles) and cannot update another author's profile unless they hold the admin role.

**AC-3.6** Deleting an author account does not delete their posts; ownership is transferred
to the admin account with a system note.

**AC-3.7** Author avatar URLs that return a 4xx/5xx response fall back to a generated
initial-based placeholder avatar.

### Feature 4: Tags, Categories, Search

**AC-4.1** A post can have zero or more tags (max 10) and zero or one category; both are
stored relationally in the database.

**AC-4.2** Tag and category pages show all published posts with that label, paginated at 10
per page, sorted by `publishedAt` descending.

**AC-4.3** Navigating to a tag or category that has no published posts returns a 200 page
with an informative empty-state message (not a 404).

**AC-4.4** The search endpoint (`GET /api/v1/search?q=<query>`) returns results within 300ms
for queries up to 100 characters against a dataset of 10,000 posts (measured in CI
performance test).

**AC-4.5** Search results include `title`, `excerpt`, `author.name`, `publishedAt`, `slug`,
and a `matchedFields` array indicating which fields matched.

**AC-4.6** A search query of fewer than 2 characters returns an empty result set (no database
query is executed).

**AC-4.7** Search is scoped to published posts only; draft and scheduled posts never appear
in search results.

**AC-4.8** The search input on the frontend debounces keystrokes by 200ms before firing the
API request.

### Feature 5: Syntax-Highlighted Code Blocks

**AC-5.1** Fenced code blocks are rendered with server-side syntax highlighting (no
client-side highlight flash); the language identifier in the fence determines the grammar
applied.

**AC-5.2** Code blocks use Geist Mono at 14px with 1.6 line-height and horizontal scrolling
for overflow (no text wrapping that breaks line numbering).

**AC-5.3** A language label (e.g., "TypeScript") is displayed above or in the top-right of
the code block; if no language is specified, the label is omitted.

**AC-5.4** A "Copy" button appears on hover (desktop) or is persistently visible (mobile);
clicking it copies the raw code string to the clipboard and changes the button label to
"Copied!" for 2 seconds.

**AC-5.5** The "Copy" button is keyboard-accessible (focusable, activatable with Enter/Space)
and has an accessible label (`aria-label="Copy code"`).

**AC-5.6** Code block color themes are distinct for dark and light mode (e.g., GitHub Dark /
GitHub Light) and switch without page reload when the theme is toggled.

**AC-5.7** An unrecognized language identifier does not throw an error; the block renders as
plain text.

### Feature 6: Draft / Publish / Schedule Workflow

**AC-6.1** A post is created with `status: draft` by default and is not accessible at its
public URL until published.

**AC-6.2** Attempting to access a draft post URL as an unauthenticated user returns a 404
(not a 403, to avoid leaking slug existence).

**AC-6.3** Publishing a post sets `status: published` and `publishedAt` to the current UTC
timestamp if no `scheduledAt` date is set.

**AC-6.4** Scheduling a post with a `scheduledAt` value in the past returns a 422 validation
error.

**AC-6.5** A scheduled post has `status: scheduled` and becomes `status: published`
automatically within 60 seconds of its `scheduledAt` timestamp (enforced by a background
job).

**AC-6.6** Unpublishing a post sets `status: draft` and removes it from all public listings
and feeds immediately (cache invalidated within 5 seconds).

**AC-6.7** The status transition history (who changed status, when, from what, to what) is
logged in an `audit_log` table for compliance.

**AC-6.8** An author cannot publish or schedule posts authored by another user unless they
hold the admin role.

### Feature 7: RSS Feed + Open Graph Metadata

**AC-7.1** `GET /rss.xml` returns a valid RSS 2.0 document (passes W3C Feed Validator)
with `Content-Type: application/rss+xml; charset=utf-8`.

**AC-7.2** `GET /atom.xml` returns a valid Atom 1.0 document with correct `updated`
timestamps.

**AC-7.3** Both feeds include only published posts, ordered by `publishedAt` descending,
limited to the configured item count (default 20, range 1–100).

**AC-7.4** Each feed item includes: `title`, `link`, `description` (excerpt or first 160
chars of content), `pubDate`/`updated`, `author`, and `category`.

**AC-7.5** Every published post page includes the following `<meta>` tags: `og:title`,
`og:description`, `og:image` (cover image URL or site default), `og:url`, `og:type`
(`article`), `article:published_time`, `article:author`.

**AC-7.6** When a cover image is present, `twitter:card` is set to `summary_large_image`;
when absent, it is set to `summary`.

**AC-7.7** The canonical URL (`<link rel="canonical">`) matches the post's public URL and
does not vary by query string.

**AC-7.8** Fetching `/rss.xml` when there are no published posts returns a valid, empty RSS
document (not a 404 or 500).

### Feature 8: Responsive Layout (360px+)

**AC-8.1** All pages render without horizontal scrollbar at viewport widths 360px, 375px,
414px, 768px, 1024px, and 1440px (verified via Playwright visual snapshots).

**AC-8.2** All interactive elements (buttons, links, form inputs) have a minimum touch target
size of 44×44px on viewports below 768px.

**AC-8.3** Navigation collapses to a hamburger menu (or equivalent accessible pattern) at
viewports below 640px; the menu is keyboard-navigable and trappable focus when open.

**AC-8.4** Images in article bodies are `max-width: 100%` and do not overflow their container
at any supported viewport.

**AC-8.5** Tables in article bodies gain horizontal scrolling rather than overflowing the
viewport on narrow screens.

**AC-8.6** The site is usable with a 200% browser zoom level without content being cut off.

**AC-8.7** No fixed-width elements wider than 360px exist in the component tree (verified via
automated Playwright viewport test).

### Feature 9: Dark + Light Mode

**AC-9.1** On first visit, the active theme matches the user's OS preference (`prefers-color-scheme`
media query); no flash of the wrong theme occurs (verified via Playwright with forced
dark/light preference).

**AC-9.2** Toggling the theme via the manual switch updates the UI within one animation frame
(≤ 16ms) using CSS custom property swaps; no full page reload occurs.

**AC-9.3** The theme preference is persisted in `localStorage` under the key `infrablog-theme`
and restored on subsequent visits before first paint (via an inlined script in `<head>`).

**AC-9.4** All color values use CSS custom properties (`--color-*`) so that theme switching
requires changing only the root token set.

**AC-9.5** The color contrast ratio meets WCAG 2.1 AA (≥ 4.5:1 for body text, ≥ 3:1 for
large text) in both light and dark themes.

**AC-9.6** Code block syntax highlight themes switch correctly when the theme is toggled
(light theme → GitHub Light palette, dark theme → GitHub Dark palette).

**AC-9.7** System-level theme changes (e.g., macOS auto dark mode) are reflected
automatically via a `matchMedia` listener when the user has not set a manual override.

### Feature 10: Admin Dashboard

**AC-10.1** All `/admin/*` routes return a 401 redirect to the login page for
unauthenticated requests; authenticated non-admin users (role: `author`) can access only
their own posts.

**AC-10.2** The admin post list displays: title, author, category, status badge, scheduled
date (if any), and last updated timestamp, in a sortable, filterable table.

**AC-10.3** Sorting by date (ascending/descending), status, and author is handled server-side
(not client-side) to support large datasets.

**AC-10.4** The admin can hard-delete a post; a confirmation modal shows the post title and
requires an explicit confirmation action before the DELETE API call is made.

**AC-10.5** The user management page lists all authors with their role, email, join date, and
post count; an admin can change a user's role or revoke access (soft-delete).

**AC-10.6** The dashboard home widget displays: total posts, published posts, scheduled
posts, and posts published in the current calendar month.

**AC-10.7** All admin data-mutation actions (create, update, delete post; change user role)
are protected by CSRF tokens and require the `Authorization` header with a valid session
cookie.

**AC-10.8** The admin area passes Lighthouse Accessibility ≥ 95 (table headers, form labels,
focus management in modals).

---

## 6. Edge Cases

### Authoring

**EC-1** An author pastes 100,000 characters of MDX into the editor; the live preview
debounce prevents render thrash, and if MDX parsing exceeds 2 seconds the preview shows a
"Rendering..." spinner instead of blocking the UI thread.

**EC-2** An author's session expires while the editor is open; the next auto-save attempt
receives a 401 and shows an "Session expired — please log in" modal with a "Save locally"
button that downloads the current content as a `.mdx` file.

**EC-3** Two admins edit the same post simultaneously; the second save succeeds but a warning
banner informs the second editor that the post was modified by another user since they opened
it (optimistic concurrency using an `updatedAt` version field).

**EC-4** An author uploads a cover image URL that is a data URI or a non-image MIME type; the
API rejects it with a 422 and explains the accepted URL format.

**EC-5** An MDX file imports a React component that does not exist; the MDX compile step
fails and the error is surfaced in the preview pane with file/line context, not a generic 500.

### Publishing & Scheduling

**EC-6** A scheduled post's `scheduledAt` timestamp falls during a background job outage; on
recovery the job publishes any posts whose `scheduledAt` has passed and logs the actual
`publishedAt` timestamp separately.

**EC-7** An author tries to schedule a post for a date more than 1 year in the future; the
API returns a 422 with a message explaining the maximum scheduling window.

**EC-8** A post is published and then immediately unpublished before any feed consumer has
fetched it; the feed accurately reflects the unpublished state within the cache TTL.

### Search

**EC-9** A search query contains SQL injection or XSS payloads; the API uses parameterized
queries (Prisma) and the response is HTML-escaped on render, so no injection is possible.

**EC-10** A search query matches zero results; the UI shows a friendly empty-state message
("No posts matched 'X'. Try different keywords.") rather than a blank list.

**EC-11** The search service is unavailable; the search input shows a non-blocking error
toast ("Search temporarily unavailable") and the rest of the page remains functional.

### Feeds

**EC-12** A post's cover image URL returns a 404 at feed-render time; the `<enclosure>` and
`og:image` fall back to the site-wide default OG image without breaking the feed document.

**EC-13** The RSS feed is requested by a crawler with `Accept: text/html`; the server ignores
the Accept header and always returns `application/rss+xml`.

### Responsive / Theming

**EC-14** A user resizes the browser window from desktop to mobile width while reading; the
layout reflows correctly without requiring a page reload.

**EC-15** A user's `localStorage` is full or disabled; the theme preference cannot be
persisted, and the system preference is used as the permanent fallback with no error thrown.

**EC-16** A user toggles the theme 50 times in rapid succession; only CSS custom properties
change — no re-renders or network requests are triggered.

### Accessibility

**EC-17** A screen reader user navigates the admin post table; all column headers have
`scope="col"`, row actions have descriptive `aria-label` values, and the focus order follows
the visual DOM order.

**EC-18** A keyboard-only user opens the mobile navigation menu; focus is trapped inside the
menu, and pressing Escape closes the menu and returns focus to the trigger button.

**EC-19** A user with a motion sensitivity preference (`prefers-reduced-motion: reduce`) sees
transitions reduced to instant opacity changes with no translate animations.

### Network Failure

**EC-20** The API is unreachable when the admin dashboard loads; Next.js ISR/SSG serves a
stale shell and the client shows a "Could not load latest data — displaying cached version"
banner.

**EC-21** A file upload for an avatar or cover image exceeds the maximum allowed size (5MB);
the API returns a 413 with a human-readable message before any database write occurs.

---

## 7. UX Notes

### General Philosophy

All UI decisions must satisfy the InfraBlog design north star: **minimal, not empty**. Every
pixel of whitespace is intentional. No decorative illustration, hero imagery, or gradient
soup. Components should feel like they belong in a Vercel or Linear product — precise,
confident, unhurried.

### Typography

- Body text in articles uses **Source Serif Pro** (or Inter as fallback) at 18px desktop /
  16px mobile. This is a deliberate departure from system-ui defaults; the serif face
  increases reading comfort for long-form content.
- Code always uses **Geist Mono**. Never mix Geist Mono with prose inline outside of
  `<code>` elements.
- Heading hierarchy must be visually unambiguous: h1 is the post title (one per page),
  h2/h3 are section markers. h4+ should be avoided in article bodies.
- Line length is constrained to 680px max — approximately 65–75 characters at 18px — which
  is the sweet spot for reading comfort established by typographic research.

### Color & Theming

- The default light theme background is `#FAFAFA` (near-white), text is `#0A0A0A`
  (near-black). This avoids pure-white glare while preserving contrast.
- Dark theme reverses the palette: background `#0A0A0A`, text `#FAFAFA`, with surface
  elevations using grays in the `#111`–`#222` range.
- A single accent color (default: indigo or the publication's configured brand color) is used
  sparingly for interactive elements (links, buttons, focus rings). It must not appear on more
  than 10% of the visual surface on any page.
- Avoid using color as the sole differentiator for status (use icon + color + text label for
  post status badges).

### Motion

- All transitions are 150–250ms, ease-out. Longer durations feel sluggish; shorter feel
  abrupt.
- Prefer `opacity` and `transform` (GPU-composited) for all animations. Never animate
  `height`, `width`, `top`, `left`, or other layout-triggering properties.
- Page transitions (if implemented) use a minimal fade; no slide or zoom animations that
  could feel disorienting.
- The theme toggle animates the icon (sun/moon) with a 200ms rotation + fade; the background
  color change is instant via CSS custom property swap.

### Editor

- The split-pane editor should feel like a premium tool (inspired by Linear's inline editor),
  not a textarea with a preview div. The MDX source pane uses a monospace editor (CodeMirror
  or Monaco) with InfraBlog's dark/light code theme applied.
- Error states (save failed, parse error) use a red-tinted banner with a clear, actionable
  message. Avoid generic "Something went wrong" copy.
- The "Publish" button is prominently placed (top-right of the editor toolbar), uses the
  accent color, and shows a confirmation popover (not a modal) to prevent accidental
  publishing.

### Admin Dashboard

- The admin dashboard adopts the 1200px app shell max-width, not the 680px article
  constraint.
- Tables use zebra striping in dark mode only (light mode tables rely on border lines);
  row hover states use a subtle background shift (`bg-gray-50` / `bg-gray-900`).
- Destructive actions (delete post, revoke user) use a red-outlined secondary button that
  requires a confirmation step. Primary buttons (save, publish) use the accent color.
- Empty states (no posts yet, no users) include a short headline, one sentence of context,
  and a clear CTA button — not just a blank table.

### Responsive Breakpoints

- Mobile-first CSS: all base styles target 360px; breakpoints are `sm` (640px), `md`
  (768px), `lg` (1024px), `xl` (1280px).
- Navigation at mobile: a single hamburger icon (24×24px tap target padded to 44×44px)
  opens a full-height slide-over drawer. The drawer has a dark overlay and closes on
  outside click or Escape.
- Article images on mobile are full-bleed (edge-to-edge) to maximize the narrow viewport;
  on desktop they are constrained to the 680px content column.

### Accessibility

- All images must have meaningful `alt` text; decorative images use `alt=""`.
- Focus rings must always be visible (never `outline: none` without an alternative).
  InfraBlog uses a 2px offset ring in the accent color.
- All form inputs have associated `<label>` elements (not placeholder-only labels).
- Color contrast ratios are enforced at the design token level, not audited post-hoc.

---

## 8. Open Questions

**OQ-1** — **Search implementation:** Should v1 use PostgreSQL full-text search (`tsvector`
/ `tsquery`) or a lightweight client-side index (Fuse.js on a pre-built JSON manifest)?
PostgreSQL FTS is more scalable and supports stemming but requires backend work; Fuse.js
requires no backend changes but may degrade on very large post counts. *Decision needed
before architect phase.*

**OQ-2** — **Cover image storage:** Should authors reference images by external URL only, or
should the platform support direct file uploads in v1? Direct uploads require S3/R2 storage
configuration and a signed-URL flow, adding scope. *Recommend URL-only for v1 with a v1.1
upload story.*

**OQ-3** — **Scheduling reliability:** The background job for scheduled publishing needs a
home. Options: (a) a cron job on the Express API server, (b) Vercel Cron (frontend
serverless), (c) a third-party queue (BullMQ + Redis). BullMQ is most robust but adds a
Redis dependency. *Decision needed before architect phase; an ADR will be required.*

**OQ-4** — **MDX component allowlist:** Which React components should be available in MDX
by default (e.g., `<Callout>`, `<Video>`, `<Tweet>`)? Unlimited JSX imports in MDX are a
security risk (arbitrary code execution). The architect should define a component
allowlist strategy (e.g., `next-mdx-remote` with explicit component map). *Decision
needed before developer phase.*

**OQ-5** — **Slug uniqueness scope:** Should slugs be globally unique across all authors
(e.g., `infrablog.com/my-post`) or namespaced by author (e.g.,
`infrablog.com/authors/alice/my-post`)? The flat URL structure is cleaner for readers;
the namespaced structure is cleaner for multi-author publications. *Product decision
required.*

**OQ-6** — **RSS item limit configuration:** Should the feed item limit be a static config
value in an environment variable, or an admin-configurable setting stored in the database?
Database-stored settings require a `site_settings` table; env var is simpler but requires
a redeploy to change. *Recommend database-stored for v1 to avoid redeploys.*

**OQ-7** — **Internationalization readiness:** While i18n is explicitly out of scope for v1,
should the codebase be structured to make it easy to add later (e.g., all user-facing
strings extracted to a `messages/en.json` file)? This is low cost if done from the start
and high cost if retrofitted. *Recommend yes, as a coding convention, without shipping a
second locale.*

**OQ-8** — **Audit log retention:** The `audit_log` table will grow unboundedly. Should v1
include a retention policy (e.g., 90-day rolling delete) or simply document the need for a
future cleanup job? *Recommend documenting as a known follow-up rather than blocking v1.*
