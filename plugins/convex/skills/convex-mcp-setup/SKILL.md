---
name: convex-mcp-setup
description: Configure or troubleshoot the Convex MCP server for Codex. Use when the user asks for deployment-aware Convex context, MCP setup, MCP tools, production safety, or Codex config.toml snippets.
---

# Convex MCP Setup

Use this skill for Convex MCP configuration and deployment-aware workflows in Codex.

## Bundled Config

This plugin includes a Codex MCP server config:

```json
{
  "mcpServers": {
    "convex": {
      "command": "npx",
      "args": ["-y", "convex@latest", "mcp", "start"]
    }
  }
}
```

The equivalent manual Codex config in `~/.codex/config.toml` is:

```toml
[mcp_servers.convex]
command = "npx"
args = ["-y", "convex@latest", "mcp", "start"]
```

## Tool Use

Start with `status` to choose the deployment selector. Then use:

- `tables` for schema and table metadata.
- `data` for paginated table reads.
- `runOneoffQuery` for read-only JavaScript inspection.
- `functionSpec` for deployed function metadata.
- `run` for function calls.
- `logs` for recent execution logs.
- `insights` for resource limits and OCC conflict signals.
- `envList`, `envGet`, `envSet`, `envRemove` for environment variables.

## Safety

- The default MCP server targets development deployments.
- Production access is disabled by default by Convex.
- Do not add `--dangerously-enable-production-deployments` unless the user explicitly asks and the task truly needs production.
- Be careful with `run`, `envSet`, and `envRemove`; they can change deployed behavior.
- Prefer read-only MCP tools when investigating.

## Troubleshooting

Run the read-only setup helper:

```bash
node plugins/convex/scripts/check-convex-setup.mjs
```

If the MCP server does not start, check that Node can run `npx` and that the environment has internet access to download `convex@latest`.
