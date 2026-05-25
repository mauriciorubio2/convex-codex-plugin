---
name: convex-auth-setup
description: Set up or review Convex authentication and authorization. Use for WorkOS, Auth0, Clerk, Convex Auth, custom JWTs, users tables, role checks, custom functions, and protected data flows.
---

# Convex Auth Setup

Use this skill for authentication, identity mapping, and authorization in Convex apps.

## Setup Shape

- Identify the auth provider already used by the frontend before adding a new one.
- Keep user identity mapping server-side.
- Store app user records in a `users` table with an index suited to the provider identity, commonly `tokenIdentifier`.
- Provide helper functions such as `getCurrentUser`, `requireCurrentUser`, or role-specific guards.
- Use custom Convex functions to centralize auth and data protection patterns.

## Security Defaults

- Public functions that access private data must call `ctx.auth.getUserIdentity()`.
- Authorization must check server-side ownership, membership, organization, role, or capability records.
- Do not trust user ids, organization ids, or role names supplied by the client.
- Keep admin-only mutations internal unless there is a real public admin API with explicit checks.
- Validate both arguments and returns on public functions.

## Common Pattern

1. Configure provider integration.
2. Create or update `users` schema.
3. Add identity index.
4. Add `getCurrentUser` or `requireCurrentUser` helper.
5. Update protected queries and mutations to call the helper.
6. Add tests or manual verification for unauthenticated, unauthorized, and authorized paths.

## Verification

Use the Convex MCP server for deployment-aware inspection when available:

- `functionSpec` to inspect public functions and arguments.
- `tables` to inspect declared and inferred schemas.
- `run` only on safe dev or preview functions unless the user explicitly authorizes the target deployment.
