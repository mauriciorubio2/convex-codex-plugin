---
name: convex-function-creator
description: Create or review Convex queries, mutations, actions, scheduled functions, HTTP routes, and internal helpers with validation, auth, indexes, and safe error handling.
---

# Convex Function Creator

Use this skill for files under `convex/` that define queries, mutations, actions, HTTP routes, or internal functions.

## Function Defaults

- Public functions must define `args` validators.
- Public functions should define `returns` validators.
- Keep Convex wrappers thin. Put reusable business logic in plain TypeScript helpers.
- Always await promises from `ctx.db`, `ctx.scheduler`, storage APIs, and external clients.
- Throw for exceptional states. Return `null` or a typed result for expected absence.
- Avoid `any`; keep TypeScript strict-friendly.

## Queries

- Queries are read-only and reactive.
- Avoid `Date.now()` inside queries because it breaks stable reactivity expectations.
- Prefer `.withIndex()` and `.withSearchIndex()` over `.filter()` on database queries.
- Avoid unbounded `.collect()`. Use pagination, `take`, denormalized counts, or an index that bounds the result set.

## Mutations

- Mutations run in transactions, so keep them deterministic and fast.
- Authenticate with `ctx.auth.getUserIdentity()` when user data is protected.
- Authorize against server-side ownership or membership records. Never trust a client-provided user id.
- Patch only validated fields.

## Actions

- Use actions for external APIs, network calls, AI model calls, long-running work, or Node APIs.
- Add `"use node";` when an action imports Node-only modules or uses Node runtime APIs.
- Keep database reads and writes inside queries and mutations called from the action.

## Scheduling

- Schedule internal functions, not public `api` functions.
- Pass validated, minimal payloads.
- Make scheduled handlers idempotent when retries are possible.

## Verification

Run generated type and static checks:

```bash
npx convex dev --once
node plugins/convex/scripts/convex-static-audit.mjs
```
