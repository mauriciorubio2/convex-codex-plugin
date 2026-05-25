#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const projectArg = args.find((arg) => !arg.startsWith("--"));
const projectDir = path.resolve(projectArg ?? process.cwd());

function readText(filePath) {
  try {
    return readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function readJson(filePath) {
  const text = readText(filePath);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function detectPackageManager(root) {
  if (existsSync(path.join(root, "bun.lockb")) || existsSync(path.join(root, "bun.lock"))) return "bun";
  if (existsSync(path.join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(root, "yarn.lock"))) return "yarn";
  if (existsSync(path.join(root, "package-lock.json"))) return "npm";
  return "npm";
}

function installCommand(packageManager, packageName) {
  if (packageManager === "pnpm") return `pnpm add ${packageName}`;
  if (packageManager === "yarn") return `yarn add ${packageName}`;
  if (packageManager === "bun") return `bun add ${packageName}`;
  return `npm install ${packageName}`;
}

function runCommand(packageManager, command) {
  if (packageManager === "pnpm") return `pnpm exec ${command}`;
  if (packageManager === "yarn") return `yarn ${command}`;
  if (packageManager === "bun") return `bun x ${command}`;
  return `npx ${command}`;
}

function check(status, name, detail, fix) {
  return { status, name, detail, fix };
}

const packageManager = detectPackageManager(projectDir);
const packageJsonPath = path.join(projectDir, "package.json");
const packageJson = readJson(packageJsonPath);
const dependencies = {
  ...(packageJson?.dependencies ?? {}),
  ...(packageJson?.devDependencies ?? {}),
};
const convexJson = readJson(path.join(projectDir, "convex.json"));
const agentsMd = readText(path.join(projectDir, "AGENTS.md"));
const codexConfig = readText(path.join(homedir(), ".codex", "config.toml"));

const hasPackageJson = Boolean(packageJson);
const hasConvexPackage = Boolean(dependencies.convex);
const hasConvexDir = existsSync(path.join(projectDir, "convex"));
const hasSchema = existsSync(path.join(projectDir, "convex", "schema.ts"));
const hasGeneratedTypes =
  existsSync(path.join(projectDir, "convex", "_generated", "api.d.ts")) ||
  existsSync(path.join(projectDir, "convex", "_generated", "server.d.ts"));
const hasGeneratedGuidelines = existsSync(
  path.join(projectDir, "convex", "_generated", "ai", "guidelines.md"),
);
const agentsMentionsConvex = /\bconvex\b/i.test(agentsMd);
const codexMcpConfigured =
  /\[mcp_servers\.convex\]/.test(codexConfig) ||
  /"mcpServers"\s*:\s*\{[\s\S]*"convex"/.test(codexConfig);
const aiFilesAgents = convexJson?.aiFiles?.skills?.agents;

const checks = [
  check(
    hasPackageJson ? "pass" : "warn",
    "package.json",
    hasPackageJson ? "Found project package.json." : "No package.json found at the project root.",
    hasPackageJson ? null : "Run from the app root or create a JavaScript/TypeScript project first.",
  ),
  check(
    hasConvexPackage ? "pass" : "warn",
    "convex package",
    hasConvexPackage
      ? `Found convex dependency (${dependencies.convex}).`
      : "The convex npm package is not listed in dependencies.",
    hasConvexPackage ? null : installCommand(packageManager, "convex"),
  ),
  check(
    hasConvexDir ? "pass" : "warn",
    "convex directory",
    hasConvexDir ? "Found convex/." : "No convex/ directory found.",
    hasConvexDir ? null : runCommand(packageManager, "convex dev --once"),
  ),
  check(
    hasSchema ? "pass" : "info",
    "schema",
    hasSchema ? "Found convex/schema.ts." : "No convex/schema.ts found yet.",
    hasSchema ? null : "Add a schema when the app has persistent data shapes.",
  ),
  check(
    hasGeneratedTypes ? "pass" : "warn",
    "generated types",
    hasGeneratedTypes ? "Found Convex generated TypeScript files." : "Generated Convex types are missing.",
    hasGeneratedTypes ? null : runCommand(packageManager, "convex dev --once"),
  ),
  check(
    agentsMentionsConvex && hasGeneratedGuidelines ? "pass" : "warn",
    "Convex AI files",
    agentsMentionsConvex && hasGeneratedGuidelines
      ? "AGENTS.md and generated Convex AI guidelines are present."
      : "Convex AI guidance is missing or incomplete.",
    agentsMentionsConvex && hasGeneratedGuidelines ? null : runCommand(packageManager, "convex ai-files install"),
  ),
  check(
    codexMcpConfigured ? "pass" : "info",
    "Codex MCP config",
    codexMcpConfigured ? "Convex MCP appears in Codex config." : "Convex MCP was not found in ~/.codex/config.toml.",
    codexMcpConfigured
      ? null
      : 'Add [mcp_servers.convex] with command = "npx" and args = ["-y", "convex@latest", "mcp", "start"].',
  ),
];

const result = {
  projectDir,
  packageManager,
  aiFilesAgents: Array.isArray(aiFilesAgents) ? aiFilesAgents : null,
  checks,
};

if (json) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  process.stdout.write(`Convex setup report for ${projectDir}\n`);
  process.stdout.write(`Package manager: ${packageManager}\n\n`);
  for (const item of checks) {
    const marker = item.status.toUpperCase().padEnd(4);
    process.stdout.write(`[${marker}] ${item.name}: ${item.detail}\n`);
    if (item.fix) process.stdout.write(`       Next: ${item.fix}\n`);
  }
  if (result.aiFilesAgents) {
    process.stdout.write(`\nconvex.json aiFiles.skills.agents: ${result.aiFilesAgents.join(", ")}\n`);
  }
}
