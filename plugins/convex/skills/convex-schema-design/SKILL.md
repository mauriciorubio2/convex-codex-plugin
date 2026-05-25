---
name: convex-schema-design
description: Design or review Convex schemas. Use when editing convex/schema.ts, choosing tables, validators, indexes, relationships, document shapes, or planning schema changes.
---

# Convex Schema Design

Use this skill when working with `convex/schema.ts` or schema-adjacent data modeling.

## Principles

- Prefer flat relational documents with `v.id("table")` references over deeply nested objects.
- Use arrays only for small, bounded collections. Use tables for unbounded or frequently queried lists.
- Add indexes for query access patterns. Query with `.withIndex()` instead of scanning and filtering large tables.
- Avoid redundant indexes where one index prefix already covers the access pattern.
- Define validators carefully with `v.object`, `v.union`, `v.optional`, `v.literal`, and table IDs.
- Treat generated types as source-of-truth feedback. Run `npx convex dev --once` after schema edits.

## Existing Data

If data may already exist:

- Avoid making a new field required in one step.
- Add it as optional first.
- Backfill documents in batches.
- Verify the backfill.
- Only then make the field required.

Route that work to `convex-migration-helper` when there is any risk of existing documents.

## Review Checklist

- Every query path has a suitable index or an intentionally bounded scan.
- Foreign keys are indexed when looked up from the child side.
- Table names are domain nouns, not UI component names.
- Sensitive data is separated enough for authorization checks to stay simple.
- Schema comments explain unusual modeling decisions, not obvious fields.

## Verification

Run:

```bash
npx convex dev --once
```

When reviewing for common performance risks, also run:

```bash
node plugins/convex/scripts/convex-static-audit.mjs
```
