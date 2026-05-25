# Convex Codex Plugin

Convex Codex Plugin is a community, open source Codex plugin for building and maintaining Convex apps. It gives Codex native Convex workflows for setup, schema design, functions, auth, migrations, performance audits, components, and MCP deployment context.

It is inspired by Convex's official Cursor and Claude Code guidance, but it is a separate Codex plugin with Codex plugin metadata, Codex skills, Codex MCP configuration, and zero-dependency helper scripts.

## What It Includes

- Codex skills for common Convex workflows.
- A bundled Convex MCP server config using `npx -y convex@latest mcp start`.
- Read-only setup checks for Convex, generated types, AI files, and Codex MCP config.
- A static audit script for common Convex anti-patterns.
- Repo-local marketplace metadata for Codex plugin installation.

## Install

Add this repository as a Codex plugin marketplace:

```bash
codex plugin marketplace add https://github.com/mauriciorubio2/convex-codex-plugin.git
codex plugin add convex@convex-codex-plugin
```

For local development from a checkout:

```bash
codex plugin marketplace add ./convex-codex-plugin
codex plugin add convex@convex-codex-plugin
```

## Example Prompts

```text
$convex-quickstart Add Convex to this Next.js app and install the official Convex AI files.
```

```text
$convex-schema-design Review convex/schema.ts for indexes and migration risks.
```

```text
$convex-performance-audit Use MCP and static checks to find slow Convex queries.
```

## Helper Scripts

Run from a Convex app root after installing or from this repository with a project path:

```bash
node plugins/convex/scripts/check-convex-setup.mjs /path/to/app
node plugins/convex/scripts/convex-static-audit.mjs /path/to/app
```

JSON output is available with `--json`. Static audit can fail CI on findings with `--strict`.

## Convex MCP

The plugin includes:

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

Convex disables production deployment access by default. Only enable production MCP access when the user explicitly requests it and understands the risk.

## Recommended Convex Setup

Convex recommends installing managed AI files:

```bash
npx convex ai-files install
```

For Codex cloud or other non-interactive agent environments, a good setup step is:

```bash
npx convex dev --once
```

For interactive local development, keep `npx convex dev` running so generated types stay current.

## References

- [Convex AI Code Generation](https://docs.convex.dev/ai)
- [Using Codex with Convex](https://docs.convex.dev/ai/using-codex)
- [Convex MCP Server](https://docs.convex.dev/ai/convex-mcp-server)
- [Convex Agent Skills](https://docs.convex.dev/ai/agent-skills)
- [Convex Cursor plugin source](https://github.com/get-convex/convex-agent-plugins)

## Development

```bash
npm test
npm run validate:json
npm run validate:plugin
```

## Safety and Privacy

This plugin does not vendor Convex credentials or send data to a third-party service by itself. The bundled MCP server runs the official Convex CLI via `npx` and can access deployments according to the Convex CLI and MCP options in use.

Do not commit `.env.local`, deployment keys, dashboard tokens, or exported production data.

## Contributing

Contributions are welcome. Keep changes focused, include tests for scripts or behavior changes, and include a short elevator pitch in pull requests.

## License

MIT
