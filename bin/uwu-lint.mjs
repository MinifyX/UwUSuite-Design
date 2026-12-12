#!/usr/bin/env node
// uwu-lint: keeps an app on the design system (docs/lint.md).
//
//   uwu-lint [paths…] [--report] [--json]
//
// Without paths it checks src/. It reports raw colours, Tailwind's own palette, arbitrary colour
// classes, website styles in app code and the tokens renamed in 1.23. Errors fail the run (exit 1);
// warnings do not. --report prints the adoption numbers (governance.md) instead and never fails.
//
// Settings in the app's package.json:
//
//   "uwuLint": { "ignore": ["src/editor/themes.ts", "**/legacy/**"], "off": ["black-white"], "website": false }

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { globToRegExp, isLintable, lintSource } from "./lint-rules.mjs";

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: { report: { type: "boolean" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" } },
});
if (args.help) {
  console.log("uwu-lint [paths…] [--report] [--json]   (docs: @uwusuite/design/docs/lint.md)");
  process.exit(0);
}

const cwd = process.cwd();
let pkg = {};
try {
  pkg = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
} catch {
  // Not a package root: defaults.
}
const settings = pkg.uwuLint ?? {};
const ignore = (settings.ignore ?? []).map(globToRegExp);
const SKIP = new Set(["node_modules", "dist", "build", "target", "gen", ".git", ".svelte-kit", "coverage"]);

function* walk(path) {
  const stat = statSync(path, { throwIfNoEntry: false });
  if (!stat) return;
  if (stat.isFile()) {
    yield path;
    return;
  }
  for (const entry of readdirSync(path)) if (!SKIP.has(entry)) yield* walk(join(path, entry));
}

const roots = (positionals.length ? positionals : ["src"]).map((p) => resolve(cwd, p));
const results = [];
for (const root of roots)
  for (const file of walk(root)) {
    const rel = relative(cwd, file).split(sep).join("/");
    if (!isLintable(rel) || ignore.some((re) => re.test(rel))) continue;
    const findings = lintSource(readFileSync(file, "utf8"), rel, settings);
    if (findings.length) results.push({ file: rel, findings });
  }

const all = results.flatMap((r) => r.findings);
const count = (level) => all.filter((f) => f.level === level).length;

if (args.report) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const spec = deps["@uwusuite/design"] ?? "not installed";
  const version = /(\d+\.\d+\.\d+(?:-[\w.]+)?)/.exec(spec)?.[1] ?? spec;
  const byRule = Object.fromEntries(
    [...new Set(all.map((f) => f.rule))].map((r) => [r, all.filter((f) => f.rule === r).length]),
  );
  const report = { app: pkg.name ?? relative(resolve(cwd, ".."), cwd), design: version, files: results.length, byRule };
  if (args.json) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`${report.app}: @uwusuite/design ${version}`);
    for (const [rule, n] of Object.entries(byRule)) console.log(`  ${rule.padEnd(18)} ${n}`);
    if (!all.length) console.log("  nothing to report");
  }
  process.exit(0);
}

if (args.json) console.log(JSON.stringify(results, null, 2));
else {
  for (const { file, findings } of results)
    for (const f of findings)
      console.log(`${file}:${f.line}:${f.column}  ${f.level.padEnd(7)} ${f.rule.padEnd(17)} ${f.text}  ${f.message}`);
  console.log(`uwu-lint: ${count("error")} errors, ${count("warning")} warnings in ${results.length} files`);
}
process.exit(count("error") ? 1 : 0);
