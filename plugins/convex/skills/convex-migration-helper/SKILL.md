---
name: convex-migration-helper
description: Plan and implement safe Convex data migrations. Use when adding required fields, changing field types, splitting tables, backfilling data, renaming fields, or migrating production data.
---

# Convex Migration Helper

Use this skill when a schema change affects existing data or might need a staged rollout.

## Safe Migration Pattern

1. Read the current schema, functions, and access patterns.
2. Add new fields as optional or add new tables alongside old data.
3. Dual-read or dual-write only when necessary.
4. Backfill in bounded batches.
5. Verify counts and representative documents.
6. Switch readers.
7. Remove old fields or code after the new path is stable.
8. Make fields required only after all existing documents satisfy the new shape.

## Batch Work

- Use internal functions for backfills.
- Keep batches small enough to avoid resource limits.
- Make migration steps idempotent.
- Store progress when a migration spans multiple runs.
- Log enough to resume safely, but never log secrets or private payloads.

## Deployment Safety

- Default to development or preview deployments.
- Do not run production migrations without explicit user approval and a rollback plan.
- Prefer `runOneoffQuery` for read-only inspection.
- Use the MCP `data`, `tables`, `functionSpec`, `logs`, and `insights` tools for context when available.

## Completion Criteria

- Generated types pass.
- Old and new readers agree on expected documents.
- Backfill has a verification query.
- The changelog or PR summary calls out rollout order when relevant.
