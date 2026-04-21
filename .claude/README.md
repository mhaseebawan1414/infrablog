# .claude/ — Agents & Commands

This directory configures the multi-agent SDLC workflow for InfraBlog in Claude Code.

## Agents

| Agent         | Role                                           |
|---------------|------------------------------------------------|
| orchestrator  | Senior lead. Routes work, gates approvals.     |
| analyst       | Requirements & design.                         |
| architect     | Technical design, task breakdown, ADRs.        |
| developer     | Implementation.                                |
| reviewer      | Senior code review.                            |
| qa            | Test coverage & full-suite runs.               |
| devops        | Deployment, CI/CD, migrations.                 |
| doc-writer    | README, API ref, user guides, changelog.       |

## Commands

- `/sdlc-start <feature>` — kick off a new feature through the full workflow
- `/sdlc-status <slug>`   — show current phase and status
- `/sdlc-next <slug>`     — advance to the next phase

## How it works

The **orchestrator** is the only agent that talks to you directly during a feature.
It dispatches specialists, reads their output, gates approvals, and reports back
one phase at a time. Specialists do not talk to each other directly — they hand off
artifacts in `docs/` that the next agent reads as input.

See the project root `CLAUDE.md` for the full workflow contract and quality gates.
