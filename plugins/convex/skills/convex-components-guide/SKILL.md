---
name: convex-components-guide
description: Design or integrate Convex components. Use when adding convex.config.ts, using @convex-dev components, creating reusable Convex modules, or deciding between app code and component boundaries.
---

# Convex Components Guide

Use this skill when a Convex app needs reusable backend features or third-party Convex components.

## When Components Fit

- The feature has a clear boundary and can be reused.
- Tables and functions should be isolated from the main app.
- The component has its own configuration and lifecycle.
- A maintained `@convex-dev/*` component already solves the problem.

Keep ordinary app-specific business logic in the app unless the boundary is real.

## Setup

Component setup usually belongs in `convex/convex.config.ts`:

```ts
import { defineApp } from "convex/server";

const app = defineApp();

export default app;
```

Install and register components according to the component package docs, then run:

```bash
npx convex dev --once
```

## Design Guidance

- Keep component APIs narrow.
- Avoid leaking component table details into app code.
- Use sibling components for separate reusable domains.
- Document required environment variables.
- Add tests or small verification functions for integration points.

## Safety

- Check package docs and versions before adding a component.
- Do not migrate existing app data into a component without a staged plan.
- Prefer official Convex component guidance over hand-rolled conventions.
