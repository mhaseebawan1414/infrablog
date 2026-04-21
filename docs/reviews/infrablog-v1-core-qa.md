# InfraBlog v1 — QA Report
**Slug:** infrablog-v1-core
**Date:** 2026-04-19
**Verdict:** FAIL

---

## Test Coverage Added

Two Vitest unit test files exist (added post-review):

| File | Tests | What They Cover |
|------|-------|-----------------|
| `apps/api/src/__tests__/posts.test.ts` | 2 | Prisma mock: `findMany` scoped to PUBLISHED; `findUnique` returns null for unknown slug |
| `apps/api/src/__tests__/search.test.ts` | 3 | `shouldSearch` guard: 2-char minimum, single-char block, empty-string block |

**Zero Playwright e2e tests exist.**

---

## Test Run (estimated — no runtime available)

All 5 unit tests are expected to PASS: the mocks and pure-function logic are correctly
written against the implementation. No flakiness risk identified.

---

## Acceptance Criteria Coverage (table)

| Feature | Critical ACs | Has Test Coverage | Gap |
|---------|-------------|-------------------|-----|
| F1 MDX Authoring | AC-1.3, 1.4, 1.5, 1.8 | None | Auto-save, 409 duplicate slug, localStorage fallback |
| F2 Reader UI | AC-2.4, 2.5, 2.6, 2.8 | None | Lighthouse CI, CLS, LCP, no-JS render |
| F3 Author Profiles | AC-3.2, 3.3, 3.5, 3.6 | None | Pagination, invite flow, profile edit, delete/transfer |
| F4 Tags/Search | AC-4.4, 4.6, 4.7, 4.8 | Partial (AC-4.6 guard only) | FTS perf, matchedFields, frontend debounce |
| F5 Code Blocks | AC-5.1–5.6 | None | Entire feature untested |
| F6 Workflow | AC-6.1, 6.2, 6.5, 6.7, 6.8 | Partial (PUBLISHED filter, null slug) | Scheduler, audit log, ownership check, unpublish |
| F7 RSS/OG | AC-7.1–7.8 | None | Feed validity, OG tags, canonical URL, Atom feed |
| F8 Responsive | AC-8.1–8.7 | None | Viewport snapshots, touch targets, hamburger nav |
| F9 Dark/Light | AC-9.1, 9.3, 9.7 | None | FOWT, localStorage persistence, matchMedia listener |
| F10 Admin | AC-10.1, 10.5, 10.7 | None | Auth redirect, user mgmt page, CSRF |

---

## Issues Found

**BLOCKER — Missing e2e test suite.** No Playwright tests exist. The SDLC policy and
architecture require e2e coverage for all critical user paths (FOWT, draft→404, publish
flow, responsive viewports, hamburger nav, copy button, admin redirect).

**BLOCKER — Unit coverage is near-zero.** Only 5 unit tests cover 2 of ~60 acceptance
criteria. The reviewer listed 9 task groups requiring tests (Tasks 3–12); none have been
written.

**BLOCKER — Features under test have known implementation gaps.** The two tested
behaviors (PUBLISHED filter, 2-char search guard) correspond to reviewer-applied fixes
(F-1, F-6), not original developer logic. Several blockers from the review (B-2 scheduler,
B-4 MDX RSC, B-5 syntax highlighting, B-6 Atom feed, B-7 mobile nav, B-8 admin pages) have
no tests and no implementation to test against.

**GAP — No CI pipeline.** GitHub Actions workflow is absent (B-10); tests cannot run
automatically on PRs.

**GAP — No performance/Lighthouse tests.** AC-2.4, 2.5, 2.6, 9.1, 10.8 all require
automated Lighthouse or Playwright audits; none are configured.
