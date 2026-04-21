---
description: Show the current phase and status of an in-progress feature. Pass the feature slug as an argument.
---

# /sdlc-status

Slug: $ARGUMENTS

## Instructions

1. Read `docs/requirements/$ARGUMENTS.md` if it exists — note the status field.
2. Read `docs/architecture/$ARGUMENTS.md` if it exists — note the status field.
3. Read `docs/reviews/$ARGUMENTS.md` if it exists — note the verdict.
4. Check git log for commits referencing the slug: `git log --grep="$ARGUMENTS" --oneline`.
5. Report to the user in this format:

```
Feature: $ARGUMENTS

Requirements:  <status or NOT STARTED>
Architecture:  <status or NOT STARTED>
Implementation: <commit count> commits
Review:        <verdict or NOT STARTED>
QA:            <verdict or NOT STARTED>
Docs:          <UPDATED | NOT STARTED>
Deployment:    <status or N/A>

Current phase: <best guess of what's next>
```
