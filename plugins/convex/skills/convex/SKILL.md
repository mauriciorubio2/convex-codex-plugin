---
name: convex
description: General Convex workflow router for Codex. Use when the user asks for broad Convex help, asks which Convex workflow applies, or gives an underspecified task for a Convex app.
---

# Convex

Use this as the routing skill for Convex work in Codex.

If a more specific Convex skill clearly matches the request, use that skill instead:

- New project or adding Convex to an app: `convex-quickstart`
- Schema design or schema review: `convex-schema-design`
- Queries, mutations, actions, scheduled functions, or endpoints: `convex-function-creator`
- Authentication and authorization: `convex-auth-setup`
- Data migrations: `convex-migration-helper`
- Performance, indexes, OCC conflicts, query cost, or logs: `convex-performance-audit`
- Convex components: `convex-components-guide`
- MCP setup or deployment context in Codex: `convex-mcp-setup`

## Start Here

Prefer the official Convex AI files whenever possible:

```bash
npx convex ai-files install
```

That command installs or refreshes Convex-managed guidance in the project, including `AGENTS.md`, generated AI guidelines, and compatible agent skills. It is the best first step before editing a Convex app because it gives Codex current project-local Convex conventions.

Use this plugin's bundled helper when you need a quick read-only setup report:

```bash
node plugins/convex/scripts/check-convex-setup.mjs
```

Use the static audit helper before or after changes to surface common Convex risks:

```bash
node plugins/convex/scripts/convex-static-audit.mjs
```

## Codex Defaults

- Read the existing app structure before choosing a framework or package manager.
- Keep Convex work small and commit-friendly. Convex's own AI guidance recommends focused prompts and frequent commits.
- Keep `npx convex dev` running during interactive work when possible so generated types stay current.
- In non-interactive or cloud-agent environments, use `npx convex dev --once` for local agent-mode setup.
- Do not enable production MCP access unless the user explicitly asks for production access and understands that it can read and modify production data.
- Prefer official Convex docs and generated project files over stale copied rules.

## When Not to Use

- The task is not about Convex.
- The user has already named a more specific Convex skill.
- The request is only to install a Codex plugin, with no app-level Convex work.
