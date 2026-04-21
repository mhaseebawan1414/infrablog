# 0001. Use Next.js + Node/Express + Postgres

Date: 2026-04-19
Status: ACCEPTED

## Context

InfraBlog is a minimalist, high-end technical blogging platform. We need a stack that:
- Ships fast server-rendered pages (reading experience is the product)
- Supports MDX content with good DX
- Scales content-heavy workloads (lots of static + some dynamic)
- Has mature ecosystem support for auth, database, and editor tooling
- Deploys cleanly to modern edge/serverless platforms

## Decision

- **Frontend:** Next.js 14+ with the App Router, React Server Components by default
- **Backend:** Node.js + Express for the REST API, deployed separately
- **Database:** PostgreSQL via Prisma
- **Styling:** Tailwind CSS + CSS variables
- **Auth:** NextAuth.js
- **Content:** MDX

## Alternatives Considered

- **Astro + separate API:** Excellent for content sites but weaker for the admin dashboard's dynamic UI.
- **Remix + Node:** Strong choice; rejected only because Next.js has broader ecosystem and hosting momentum.
- **SvelteKit + Node:** Great DX but smaller team familiarity + ecosystem vs React.
- **Full-stack Next.js (API routes only):** Rejected — we want the API independently deployable and scalable.

## Consequences

**Positive**
- Mature tooling, strong types, clean DX.
- Server Components keep the client bundle small — aligns with the "performance is a feature" principle.
- Independent backend lets us scale API and frontend separately.

**Negative**
- Two deployment targets (Vercel + Railway/Render) add ops complexity.
- Monorepo tooling (pnpm workspaces) adds a small learning tax.

**Neutral**
- Prisma locks schema management into its migration model. Acceptable given the ecosystem benefits.
