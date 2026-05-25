import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const repoRoot = path.resolve(import.meta.dirname, "..");
const script = path.join(repoRoot, "plugins", "convex", "scripts", "check-convex-setup.mjs");

test("check-convex-setup reports core project state as JSON", () => {
  const root = path.join(tmpdir(), `convex-setup-${Date.now()}`);
  mkdirSync(path.join(root, "convex", "_generated", "ai"), { recursive: true });
  writeFileSync(
    path.join(root, "package.json"),
    JSON.stringify({ dependencies: { convex: "^1.0.0" } }),
  );
  writeFileSync(path.join(root, "convex", "schema.ts"), "export default {};\n");
  writeFileSync(path.join(root, "convex", "_generated", "api.d.ts"), "export {};\n");
  writeFileSync(path.join(root, "convex", "_generated", "ai", "guidelines.md"), "# Convex\n");
  writeFileSync(path.join(root, "AGENTS.md"), "Convex guidance is installed.\n");

  const output = execFileSync(process.execPath, [script, "--json", root], { encoding: "utf8" });
  const report = JSON.parse(output);

  assert.equal(report.projectDir, root);
  assert.equal(report.checks.find((check) => check.name === "convex package").status, "pass");
  assert.equal(report.checks.find((check) => check.name === "generated types").status, "pass");
  assert.equal(report.checks.find((check) => check.name === "Convex AI files").status, "pass");
});
