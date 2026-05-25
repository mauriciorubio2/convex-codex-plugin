---
name: convex-quickstart
description: Set up Convex in a new or existing Codex workspace. Use when starting a new Convex app, adding Convex to React, Next.js, TanStack, Vue, Svelte, React Native, or another app, or repairing first-run setup.
---

# Convex Quickstart

Use this skill to create or add a Convex backend while keeping Codex aligned with official Convex setup guidance.

## Workflow

1. Inspect the repo before installing anything.
   - Identify the package manager from lockfiles.
   - Check for `package.json`, `convex/`, `convex.json`, and existing generated files.
   - Check whether the app already has `AGENTS.md` and Convex AI guidance.

2. Install or refresh Convex AI files.

```bash
npx convex ai-files install
```

This installs managed Convex guidance for Codex and compatible agent skills. Prefer it over hand-written rules.

3. For a new app, use the official creator when the user wants a fresh project:

```bash
npm create convex@latest my-app
```

For an existing app, install Convex with the repo's package manager, then run Convex setup from the project root.

4. Generate and verify types.

```bash
npx convex dev --once
```

For interactive local work, ask the user to leave `npx convex dev` running in another terminal so Codex sees current generated types.

5. Add the smallest useful backend slice.
   - `convex/schema.ts` when data shape is known.
   - One query and one mutation for the first workflow.
   - Client calls only after generated `api` references exist.

## Guardrails

- Do not overwrite an existing `convex/` directory without reading it first.
- Do not assume cloud login is available in non-interactive shells. Convex can provision a local backend for agents.
- Do not commit `.env.local`, deployment keys, or dashboard tokens.
- Keep frontend framework choices consistent with the existing app.

## Useful Follow-on Skills

- Use `convex-schema-design` after the first tables are known.
- Use `convex-function-creator` for API functions.
- Use `convex-auth-setup` before building protected user data flows.
