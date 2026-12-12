#!/usr/bin/env node
// uwu-codemod: rewrites an app for a renamed part of the design system (docs/lint.md).
//
//   uwu-codemod accent [paths…] [--dry]
//
// accent (1.23): the pinks become the accent. --uwu-pink-solid → --uwu-accent-solid,
// bg-pink-tint → bg-accent-tint, text-on-pink → text-on-accent and so on, in every source file
// under the paths (default src/). The old names keep working until 2.0, so the rewrite can land
// app by app. Check the diff: brand art that must stay pink whatever the accent (a logo drawn in
// CSS) belongs on --uwu-brand-pink instead.

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { codemodAccent, isLintable } from "./lint-rules.mjs";

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: { dry: { type: "boolean" } },
});
const [mod, ...paths] = positionals;
const MODS = { accent: codemodAccent };
if (!MODS[mod]) {
  console.error(`uwu-codemod <${Object.keys(MODS).join("|")}> [paths…] [--dry]`);
  process.exit(2);
}

const SKIP = new Set(["node_modules", "dist", "build", "target", "gen", ".git"]);
function* walk(path) {
  const stat = statSync(path, { throwIfNoEntry: false });
  if (!stat) return;
  if (stat.isFile()) return yield path;
  for (const entry of readdirSync(path)) if (!SKIP.has(entry)) yield* walk(join(path, entry));
}

let changed = 0;
for (const root of (paths.length ? paths : ["src"]).map((p) => resolve(p)))
  for (const file of walk(root)) {
    const rel = relative(process.cwd(), file).split(sep).join("/");
    if (!isLintable(rel) && !/\.rs$/.test(rel)) continue;
    const before = readFileSync(file, "utf8");
    const after = MODS[mod](before);
    if (after === before) continue;
    changed++;
    console.log(`${args.dry ? "would change" : "changed"} ${rel}`);
    if (!args.dry) writeFileSync(file, after);
  }
console.log(`uwu-codemod ${mod}: ${changed} files`);
