# Contributing

Thanks for helping improve Convex Codex Plugin.

## Development

Run these checks before opening a pull request:

```bash
npm test
npm run validate:json
npm run validate:plugin
git diff --check
```

## Pull Requests

Keep pull requests focused and include:

- An elevator pitch or short summary explaining what changed and why.
- Tests for script behavior changes.
- Documentation updates when user-facing guidance changes.
- Changelog updates for release-visible changes.

## Style

- Prefer official Convex guidance over copied community snippets.
- Keep scripts dependency-light and safe by default.
- Guard production-affecting workflows with explicit user approval.
- Avoid adding Cursor-only or Claude-only files unless the plugin intentionally supports that agent.
