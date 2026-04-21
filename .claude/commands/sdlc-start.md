---
description: Kick off the full SDLC workflow for a new feature. Pass the feature description as an argument.
---

# /sdlc-start

You are starting a new feature through the full InfraBlog SDLC workflow.

**Feature request from user:** $ARGUMENTS

## Instructions

1. Invoke the `orchestrator` agent with the feature request above.
2. The orchestrator will:
   - Assign a slug
   - Dispatch the analyst to write requirements
   - Dispatch the architect to design
   - Dispatch the developer to implement
   - Dispatch the reviewer to audit
   - Dispatch QA to test
   - Dispatch doc-writer to document
   - Dispatch devops if deployment changes are needed
3. Between each phase, surface a one-paragraph update to the user with the artifact path.
4. Stop and ask the user before any phase that requires a decision (open questions from analyst, new dependency from architect, etc.).

Begin by invoking the orchestrator now.
