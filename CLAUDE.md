# InfraBlog — Project Context

> This file is read automatically by Claude Code at the start of every session.
> All agents must align with the rules and conventions defined here.

---

## Product

**InfraBlog** is a minimalist, high-end technical blogging platform inspired by the design
language of Vercel, Linear, Stripe Press, and Ghost Pro. It is built for engineers, founders,
and technical writers who want a fast, clean, beautifully typeset publishing surface.

### Design North Star
- **Minimal, not empty.** Generous whitespace, considered typography, purposeful motion.
- **Performance is a feature.** Lighthouse ≥ 95 across all categories on every page.
- **Content first.** The reading experience comes before chrome, navigation, or ornament.
- **Feels expensive.** Subtle gradients, crisp borders, perfect line-height, restrained color.

### Core Features (v1)
1. Markdown/MDX-based post authoring
2. Clean reader UI with typography-first layout
3. Author profiles + multi-author support
4. Tags, categories, search
5. Syntax-highlighted code blocks
6. Draft / publish / schedule workflow
7. RSS feed + Open Graph metadata
8. Responsive down to 360px
9. Dark + light mode (system-aware)
10. Admin dashboard for content management

---

## Tech Stack (fixed — do not change without an ADR)

| Layer       | Tech                                          |
|-------------|-----------------------------------------------|
| Frontend    | Next.js 14+ (App Router), React, TypeScript   |
| Styling     | Tailwind CSS + CSS variables for theming      |
| Backend     | Node.js + Express (REST API)                  |
| Database    | PostgreSQL                                    |
| ORM         | Prisma                                        |
| Auth        | NextAuth.js (email + OAuth)                   |
| Content     | MDX for posts                                 |
| Deployment  | Vercel (frontend) + Railway/Render (backend)  |
| Testing     | Vitest (unit) + Playwright (e2e)              |
| CI          | GitHub Actions                                |

---

## Repository Layout

```
infrablog/
├── apps/
│   ├── web/              # Next.js frontend
│   └── api/              # Express backend
├── packages/
│   ├── db/               # Prisma schema + client
│   ├── ui/               # Shared React components
│   └── config/           # Shared tsconfig, eslint
├── docs/                 # Requirements, architecture, reviews, ADRs
└── .claude/              # Agents + commands
```

---

## Coding Conventions

- **TypeScript strict mode** everywhere. No `any`.
- **ESM only.** No CommonJS in new code.
- **Server Components by default** in Next.js; opt into `"use client"` only when needed.
- **File naming:** `kebab-case.ts` for utilities, `PascalCase.tsx` for components.
- **API routes:** versioned under `/api/v1/*`.
- **Database:** snake_case columns, camelCase in code (Prisma handles mapping).
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).
- **Branches:** `feat/<slug>`, `fix/<slug>`, `chore/<slug>`.

---

## Design System Constants

- **Font:** Inter (UI), Geist Mono (code), optional serif (Source Serif Pro) for long-form
- **Radius:** 8px default, 12px for cards, 4px for inputs
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96 (Tailwind default)
- **Max content width:** 680px for article body, 1200px for app shell
- **Color palette:** neutral grays as foundation; single accent color (default `#0A0A0A` / `#FAFAFA`)
- **Motion:** 150–250ms, ease-out; prefer opacity + transform, avoid layout shifts

---

## SDLC Workflow (Balanced Mode)

This project uses a multi-agent SDLC workflow. When the user requests a feature, the
**orchestrator** agent coordinates work across specialized agents. See `.claude/agents/`
for each role's charter.

### Phase sequence
1. **Analyst** — writes the requirements doc → `docs/requirements/<feature>.md`
2. **Architect** — produces design + task breakdown → `docs/architecture/<feature>.md`
3. **Developer** — implements the code
4. **Reviewer (senior)** — audits against requirements + architecture → `docs/reviews/<feature>.md`
5. **QA** — writes and runs tests
6. **Doc-writer** — updates user + API docs
7. **DevOps** — handles deployment config

### Handoff contract
Each phase produces a document or artifact the next phase consumes. The orchestrator verifies
the handoff artifact exists before advancing. In balanced mode, the reviewer may wave through
trivial changes but MUST block on:
- Missing tests for new logic
- Violations of coding conventions above
- Performance regressions (Lighthouse drop)
- Schema changes without a migration
- New dependencies without justification

### Decision records
Any architectural decision (new dependency, schema change, pattern shift) must be recorded
as an ADR in `docs/decisions/NNNN-title.md` using the template in that folder.

---

## What Agents Must Never Do

- Invent a different tech stack than the one above
- Skip the review phase on code changes
- Commit secrets, API keys, or `.env` files
- Add a dependency without justifying it in an ADR
- Break the minimalist design language (no emoji-heavy UI, no gradient soup, no busy layouts)
- Write code without corresponding tests when the change includes logic
