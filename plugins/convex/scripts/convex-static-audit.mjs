#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const strict = args.includes("--strict");
const projectArg = args.find((arg) => !arg.startsWith("--"));
const projectDir = path.resolve(projectArg ?? process.cwd());
const convexDir = path.join(projectDir, "convex");

const nodeBuiltins = new Set([
  "node:fs",
  "fs",
  "node:path",
  "path",
  "node:crypto",
  "crypto",
  "node:child_process",
  "child_process",
  "node:os",
  "os",
  "node:stream",
  "stream",
]);

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "_generated" || entry === "node_modules" || entry === ".git") continue;
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry)) {
      files.push(fullPath);
    }
  }
  return files;
}

function countBraces(text) {
  let count = 0;
  for (const char of text) {
    if (char === "{") count += 1;
    if (char === "}") count -= 1;
  }
  return count;
}

function queryRanges(lines) {
  const ranges = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (!/\bquery\s*\(\s*\{/.test(lines[index])) continue;
    let depth = 0;
    let started = false;
    for (let cursor = index; cursor < lines.length; cursor += 1) {
      depth += countBraces(lines[cursor]);
      if (lines[cursor].includes("{")) started = true;
      if (started && depth <= 0) {
        ranges.push([index + 1, cursor + 1]);
        break;
      }
    }
  }
  return ranges;
}

function inRanges(lineNumber, ranges) {
  return ranges.some(([start, end]) => lineNumber >= start && lineNumber <= end);
}

function hasUseNodeDirective(lines) {
  const leading = lines
    .slice(0, 10)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("//"));
  return leading.includes('"use node";') || leading.includes("'use node';");
}

function importedNodeBuiltins(text) {
  const imports = [];
  const importRegex = /from\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|require\s*\(\s*["']([^"']+)["']\s*\)/g;
  let match;
  while ((match = importRegex.exec(text))) {
    const specifier = match[1] ?? match[2] ?? match[3];
    if (nodeBuiltins.has(specifier)) imports.push(specifier);
  }
  return imports;
}

function lineForIndex(text, index) {
  return text.slice(0, index).split(/\r?\n/).length;
}

function auditFile(filePath) {
  const text = readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const rel = path.relative(projectDir, filePath);
  const findings = [];
  const ranges = queryRanges(lines);
  const usesNodeBuiltins = importedNodeBuiltins(text);
  const hasAction = /\baction\s*\(\s*\{/.test(text);

  function add(line, severity, rule, message, fix) {
    findings.push({ file: rel, line, severity, rule, message, fix });
  }

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    if (/\.filter\s*\(\s*\(?\s*q\b/.test(line)) {
      add(
        lineNumber,
        "warning",
        "query-filter",
        "Database query uses .filter with a query builder. Prefer .withIndex or .withSearchIndex for unbounded data.",
        "Add an index for the access pattern, or filter in TypeScript only after a bounded query.",
      );
    }

    if (/\.collect\s*\(\s*\)/.test(line)) {
      add(
        lineNumber,
        "info",
        "unbounded-collect",
        "Review .collect() calls for potentially unbounded result sets.",
        "Use pagination, take(), a narrower index, or a denormalized summary when results can grow large.",
      );
    }

    if (/Date\.now\s*\(/.test(line) && inRanges(lineNumber, ranges)) {
      add(
        lineNumber,
        "warning",
        "date-now-in-query",
        "Date.now() inside a query can undermine stable reactive behavior.",
        "Pass time as an argument, store timestamps during mutations, or move time-sensitive work out of the query.",
      );
    }

    const schedulerWindow = lines.slice(index, index + 4).join("\n");
    if (/ctx\.scheduler\.run(?:After|At)\s*\(/.test(line) && /\bapi\./.test(schedulerWindow)) {
      add(
        lineNumber,
        "warning",
        "schedule-public-function",
        "Scheduled work appears to target api.*. Convex guidance recommends scheduling internal functions.",
        "Move the scheduled handler to an internal function and schedule internal.* instead.",
      );
    }
  });

  const publicFunctionRegex = /export\s+const\s+([A-Za-z0-9_]+)\s*=\s*(query|mutation|action)\s*\(\s*\{/g;
  let functionMatch;
  while ((functionMatch = publicFunctionRegex.exec(text))) {
    const [, name, kind] = functionMatch;
    const lineNumber = lineForIndex(text, functionMatch.index);
    const window = lines.slice(lineNumber - 1, lineNumber + 50).join("\n");
    if (!/\bargs\s*:/.test(window)) {
      add(
        lineNumber,
        "warning",
        "missing-args-validator",
        `Public ${kind} "${name}" does not appear to define args validators near its declaration.`,
        "Add args: {} when there are no arguments, or validate each argument with Convex validators.",
      );
    }
    if (!/\breturns\s*:/.test(window)) {
      add(
        lineNumber,
        "info",
        "missing-returns-validator",
        `Public ${kind} "${name}" does not appear to define a returns validator near its declaration.`,
        "Add returns with the expected Convex validator so callers and runtime checks stay aligned.",
      );
    }
  }

  if (hasAction && usesNodeBuiltins.length > 0 && !hasUseNodeDirective(lines)) {
    add(
      1,
      "warning",
      "missing-use-node",
      `Action file imports Node built-ins (${[...new Set(usesNodeBuiltins)].join(", ")}) without a use node directive.`,
      'Add "use node"; at the top of this file if the action needs Node APIs.',
    );
  }

  return findings;
}

let findings = [];
if (!existsSync(convexDir)) {
  findings = [
    {
      file: "convex",
      line: 1,
      severity: "warning",
      rule: "missing-convex-dir",
      message: "No convex/ directory found.",
      fix: "Run this from a Convex app root or set up Convex first.",
    },
  ];
} else {
  findings = walk(convexDir).flatMap(auditFile);
}

const summary = findings.reduce(
  (acc, finding) => {
    acc[finding.severity] = (acc[finding.severity] ?? 0) + 1;
    return acc;
  },
  { warning: 0, info: 0 },
);

const result = { projectDir, findings, summary };

if (json) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  process.stdout.write(`Convex static audit for ${projectDir}\n`);
  process.stdout.write(`Warnings: ${summary.warning ?? 0}, info: ${summary.info ?? 0}\n\n`);
  if (findings.length === 0) {
    process.stdout.write("No common Convex anti-patterns found by this static audit.\n");
  } else {
    for (const finding of findings) {
      process.stdout.write(
        `[${finding.severity.toUpperCase()}] ${finding.file}:${finding.line} ${finding.rule}\n`,
      );
      process.stdout.write(`  ${finding.message}\n`);
      process.stdout.write(`  Fix: ${finding.fix}\n`);
    }
  }
}

if (strict && findings.length > 0) {
  process.exitCode = 1;
}
