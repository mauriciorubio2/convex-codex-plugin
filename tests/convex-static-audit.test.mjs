import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const repoRoot = path.resolve(import.meta.dirname, "..");
const script = path.join(repoRoot, "plugins", "convex", "scripts", "convex-static-audit.mjs");

test("convex-static-audit finds common Convex risks", () => {
  const root = path.join(tmpdir(), `convex-audit-${Date.now()}`);
  mkdirSync(path.join(root, "convex"), { recursive: true });
  writeFileSync(
    path.join(root, "convex", "messages.ts"),
    `
import { query } from "./_generated/server";

export const list = query({
  handler: async (ctx) => {
    const now = Date.now();
    return await ctx.db.query("messages").filter((q) => q.eq(q.field("room"), "general")).collect();
  },
});
`,
  );

  const output = execFileSync(process.execPath, [script, "--json", root], { encoding: "utf8" });
  const report = JSON.parse(output);
  const rules = report.findings.map((finding) => finding.rule);

  assert.ok(rules.includes("query-filter"));
  assert.ok(rules.includes("unbounded-collect"));
  assert.ok(rules.includes("date-now-in-query"));
  assert.ok(rules.includes("missing-args-validator"));
  assert.ok(rules.includes("missing-returns-validator"));
});
