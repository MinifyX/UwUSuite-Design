// Builds the package into dist/: JavaScript and type declarations from src/ (tsc), the CSS as is.
//
//   pnpm build

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gpuiIcons } from "./gpui-icons.mjs";
import { slintIcons, slintTokens } from "./slint-export.mjs";
import { exportTokens, kitThemeSet, rust, themes } from "./tokens-export.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

rmSync(dist, { recursive: true, force: true });
execFileSync(
  process.execPath,
  [join(root, "node_modules/typescript/bin/tsc"), "-p", join(root, "tsconfig.build.json")],
  {
    stdio: "inherit",
  },
);
cpSync(join(root, "src/css"), join(dist, "css"), { recursive: true });

// Tokens for Swift, Kotlin and tools that read DTCG (scripts/tokens-export.mjs).
mkdirSync(join(dist, "tokens"), { recursive: true });
for (const [file, text] of Object.entries(exportTokens(join(root, "src/css/tokens.css"))))
  writeFileSync(join(dist, "tokens", file), text);
// The GPUI crate reads its tokens from the repo (apps take it as a git dependency), so this file is committed.
const allThemes = themes(readFileSync(join(root, "src/css/tokens.css"), "utf8"));
writeFileSync(join(root, "crates/uwu-gpui/src/tokens.rs"), rust(allThemes));
writeFileSync(join(root, "crates/uwu-gpui/assets/uwusuite-theme.json"), kitThemeSet(allThemes));

// Icons for the GPUI crate, from the compiled vocabulary (scripts/gpui-icons.mjs).
const { ICONS } = await import(pathToFileURL(join(dist, "icons/vocabulary.js")).href);
const icons = gpuiIcons(ICONS);
const iconDir = join(root, "crates/uwu-gpui/assets/icons");
rmSync(iconDir, { recursive: true, force: true });
mkdirSync(iconDir, { recursive: true });
for (const [file, svg] of Object.entries(icons.files)) writeFileSync(join(iconDir, file), svg);
writeFileSync(join(root, "crates/uwu-gpui/src/icons.rs"), icons.rust);

// The Slint crate, committed for the same reason (scripts/slint-export.mjs).
const slintUi = join(root, "crates/uwu-slint/ui");
const type = await import(pathToFileURL(join(dist, "lib/type.js")).href);
writeFileSync(join(slintUi, "tokens.slint"), slintTokens(allThemes, type));
const slint = slintIcons(ICONS);
rmSync(join(slintUi, "icons"), { recursive: true, force: true });
mkdirSync(join(slintUi, "icons"), { recursive: true });
for (const [file, svg] of Object.entries(slint.files)) writeFileSync(join(slintUi, "icons", file), svg);
writeFileSync(join(slintUi, "icons.slint"), slint.slint);

// The boot script as a file, for apps whose CSP forbids inline scripts (bootFile in appearance.ts).
const { bootFile } = await import(pathToFileURL(join(dist, "lib/appearance.js")).href);
writeFileSync(join(dist, "boot.js"), `${bootFile()}\n`);

// Every entry point has to load in plain Node, not only through a bundler: apps run their tests
// in vitest/Node against this package.
const { exports } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
for (const [name, target] of Object.entries(exports)) {
  if (typeof target !== "object") continue;
  execFileSync(
    process.execPath,
    ["--input-type=module", "-e", `await import(${JSON.stringify(pathToFileURL(join(root, target.default)).href)})`],
    {
      cwd: root,
      stdio: "inherit",
    },
  );
  console.log(`node loads ${name}`);
}
console.log("built dist/");
