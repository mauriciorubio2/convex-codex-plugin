---
name: convex-performance-audit
description: Audit Convex performance, query cost, indexes, function health, logs, OCC conflicts, subscription behavior, and common anti-patterns such as unbounded collect and query filters.
---

# Convex Performance Audit

Use this skill for performance reviews, slow functions, high bandwidth, reactive subscription cost, OCC conflicts, resource limits, or general Convex code audits.

## First Pass

Run the bundled static audit:

```bash
node plugins/convex/scripts/convex-static-audit.mjs
```

Then inspect:

- `convex/schema.ts` indexes.
- Queries that call `.filter()` on database queries.
- Unbounded `.collect()`.
- Queries with `Date.now()`.
- Mutations that read many documents before writing.
- Actions doing database-shaped work instead of delegating to queries and mutations.

## MCP-Assisted Audit

When the Convex MCP server is available, prefer these tools:

- `status` to select the deployment.
- `tables` for declared and inferred schemas.
- `functionSpec` for public/internal function shape.
- `logs` for recent failures and slow paths.
- `insights` for resource limit issues and OCC conflict signals.
- `runOneoffQuery` for read-only inspection.

Stay on dev or preview deployments unless the user explicitly approves production.

## Recommendations

- Add or reshape indexes for unbounded access paths.
- Use pagination for user-facing lists.
- Denormalize counts or summaries that would otherwise load many documents.
- Remove redundant indexes after confirming no query relies on their sort order.
- Keep high-conflict mutation reads narrow.
- Move external network work out of mutations and into actions.

## Report Shape

Lead with the highest-risk findings. Include file and line references, why the pattern is risky, and the smallest reasonable fix.
