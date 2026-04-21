# InfraBlog

A minimalist, high-end technical blogging platform.

Inspired by Vercel, Linear, Stripe Press, and Ghost Pro. Built for engineers, founders, and
technical writers who want a fast, clean, beautifully typeset publishing surface.

## Stack

Next.js 14+ · React · TypeScript · Tailwind CSS · Node/Express · PostgreSQL · Prisma · MDX

## Getting Started

```bash
pnpm install
cp .env.example .env   # fill in DATABASE_URL and other required vars
pnpm --filter @infrablog/db exec prisma migrate dev
pnpm dev
```

## Project Structure

```
infrablog/
├── apps/
│   ├── web/           Next.js 14 frontend (App Router, TypeScript)
│   └── api/           Express REST API (Node.js, TypeScript)
├── packages/
│   ├── db/            Prisma schema + generated client
│   ├── ui/            Shared React components
│   └── config/        Shared tsconfig and ESLint config
├── docs/              Requirements, architecture, reviews, ADRs
└── .claude/           Agents + slash commands for the SDLC workflow
```

## API Endpoints

All routes are prefixed with `/api/v1`. Auth-required routes need `Authorization: Bearer <ADMIN_API_KEY>`.

| Method   | Path                          | Auth | Description                  |
|----------|-------------------------------|------|------------------------------|
| GET      | `/api/v1/posts`               |      | List published posts (paginated) |
| GET      | `/api/v1/posts/:slug`         |      | Get single post by slug      |
| POST     | `/api/v1/posts`               | yes  | Create post (DRAFT)          |
| PATCH    | `/api/v1/posts/:id`           | yes  | Update post fields / status  |
| DELETE   | `/api/v1/posts/:id`           | yes  | Delete post                  |
| POST     | `/api/v1/posts/:id/publish`   | yes  | Immediately publish a post   |
| POST     | `/api/v1/posts/:id/schedule`  | yes  | Schedule post for future publish |
| GET      | `/api/v1/authors`             |      | List authors                 |
| GET      | `/api/v1/authors/:id`         |      | Get author profile           |
| GET      | `/api/v1/tags`                |      | List all tags                |
| GET      | `/api/v1/categories`          |      | List all categories          |
| GET      | `/api/v1/search`              |      | Full-text search posts       |
| GET      | `/rss.xml`                    |      | RSS 2.0 feed                 |
| GET      | `/atom.xml`                   |      | Atom feed                    |
| GET      | `/health`                     |      | Health check                 |

## SDLC Workflow

This project uses a multi-agent SDLC workflow in Claude Code. See `CLAUDE.md` for the full
context and `.claude/agents/` for each agent's charter.

```
/sdlc-start <feature description>   # kick off a new feature
/sdlc-status <feature-slug>         # check progress
/sdlc-next <feature-slug>           # advance to next phase
```

## Principles

1. **Minimal, not empty.** Considered typography, purposeful motion, generous whitespace.
2. **Performance is a feature.** Lighthouse ≥ 95 on every page.
3. **Content first.** Reading experience beats chrome.
4. **Feels expensive.** Crisp borders, perfect line-height, restrained color.
