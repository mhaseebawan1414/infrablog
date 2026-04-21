---
description: Advance the in-progress feature to the next SDLC phase. Pass the feature slug as an argument.
---

# /sdlc-next

Slug: $ARGUMENTS

## Instructions

1. Run the same status check as `/sdlc-status` internally.
2. Determine the next phase based on the current state:
   - No requirements doc → dispatch `analyst`
   - Requirements DRAFT → review with user, then dispatch `architect` once approved
   - Architecture DRAFT → review with user, then dispatch `developer` once approved
   - Developer signaled ready → dispatch `reviewer`
   - Reviewer approved → dispatch `qa`
   - QA passed → dispatch `doc-writer`
   - Docs updated → dispatch `devops` if deployment changes needed, else close out
3. Invoke the `orchestrator` agent with instructions to advance to that phase only.
4. Report the result to the user.
