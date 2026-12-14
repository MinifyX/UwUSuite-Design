// UwUSuite for Slint (crates/uwu-slint): the tokens of tokens.css, the type scale of
// src/lib/type.ts and the icon vocabulary as .slint files and SVGs. Called by build.mjs; the output
// is committed because apps take the crate as a git dependency (docs/native.md).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { dtcg } from "./tokens-export.mjs";

const ORDER = ["light", "dark", "high-light", "high-dark"];
const SKIP = /^--uwu-(pt-|type-(optical|scale)|font|mono|text-|type-)/;
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const ident = (s) => (/^\d/.test(s) ? `_${s}` : s);

/** `theme == 1 ? dark : … : light`, or the one value when every theme has the same. */
const byTheme = (lit) =>
  lit.every((v) => v === lit[0])
    ? lit[0]
    : `theme == 1 ? ${lit[1]} : theme == 2 ? ${lit[2]} : theme == 3 ? ${lit[3]} : ${lit[0]}`;

/** `ios ? 17px : android ? 16px : mac ? 13px : 14px`. */
const byPlatform = (p) => `ios ? ${p.ios}px : android ? ${p.android}px : mac ? ${p.macos}px : ${p.desktop}px`;

/**
 * ui/tokens.slint: `Tokens` (colours, lengths, durations, line heights; `theme` 0 light, 1 dark,
 * 2 high contrast light, 3 high contrast dark), `Ease` (curves: Slint cannot hand easings to Rust,
 * so they live apart from `Tokens`) and `Type` (the platform's points × optical factor × scale).
 */
export function slintTokens(all, { TEXT_POINTS, ROLE_POINTS, opticalFactor }) {
  const out = [
    "// UwUSuite design tokens. Generated from tokens.css and src/lib/type.ts by scripts/slint-export.mjs; do not edit.",
    "",
    "export global Tokens {",
    "    // 0 light, 1 dark, 2 high contrast light, 3 high contrast dark",
    "    in-out property <int> theme: 0;",
  ];
  for (const name of Object.keys(all.light)) {
    if (!name.startsWith("--uwu-") || SKIP.test(name)) continue;
    const t = ORDER.map((theme) => dtcg(all[theme][name] ?? ""));
    if (t.some((v) => !v || v.$type !== t[0].$type)) continue;
    const id = ident(name.slice(6));
    const lit = {
      color: () => t.map((v) => v.$value),
      dimension: () => t.map((v) => `${v.$value.value}px`),
      duration: () => t.map((v) => `${v.$value.value}ms`),
      number: () => (id.startsWith("leading") ? t.map((v) => `${v.$value}`) : null),
    }[t[0].$type]?.();
    if (!lit) continue;
    const type = { color: "color", dimension: "length", duration: "duration", number: "float" }[t[0].$type];
    out.push(`    out property <${type}> ${id}: ${byTheme(lit)};`);
  }
  // --uwu-focus is a box-shadow ("0 0 0 3px <colour>"); Slint draws the ring from its parts.
  const focus = ORDER.map((theme) => /(\d+)px\s+(#[0-9a-f]{6})/i.exec(all[theme]["--uwu-focus"]));
  out.push(`    out property <color> focus: ${byTheme(focus.map((m) => m[2].toLowerCase()))};`);
  out.push(`    out property <length> focus-width: ${byTheme(focus.map((m) => `${m[1]}px`))};`);
  out.push("}", "", "export global Ease {");
  for (const [name, raw] of Object.entries(all.light)) {
    const m = /^--uwu-ease-(.+)$/.exec(name);
    if (m) out.push(`    out property <easing> ${m[1]}: ${raw};`);
  }
  const optical = Object.fromEntries(Object.keys(TEXT_POINTS).map((p) => [p, opticalFactor(p)]));
  out.push(
    "}",
    "",
    "// DESIGN.md's type scale in the platform's points. `scale`: the system's text size times the",
    "// app's own setting (Darstellung → Textgröße). Text sizes as `Type.body`, roles as `Type.role-headline`.",
    "export global Type {",
    "    in-out property <float> scale: 1;",
    "    property <bool> ios: Platform.os == OperatingSystemType.ios;",
    "    property <bool> android: Platform.os == OperatingSystemType.android;",
    "    property <bool> mac: Platform.os == OperatingSystemType.macos;",
    "    // UwU Sans set as large as the system font looks (x-height, src/lib/type.ts).",
    `    property <float> optical: ios ? ${optical.ios} : android ? ${optical.android} : mac ? ${optical.macos} : ${optical.desktop};`,
    "    property <float> f: optical * scale;",
  );
  for (const token of Object.keys(TEXT_POINTS.desktop)) {
    const p = Object.fromEntries(Object.entries(TEXT_POINTS).map(([k, v]) => [k, v[token]]));
    out.push(`    out property <length> ${token}: (${byPlatform(p)}) * f;`);
  }
  for (const role of Object.keys(ROLE_POINTS.desktop)) {
    const p = Object.fromEntries(Object.entries(ROLE_POINTS).map(([k, v]) => [k, v[role]]));
    out.push(`    out property <length> role-${role}: (${byPlatform(p)}) * f;`);
  }
  out.push("}", "");
  return out.join("\n");
}

/**
 * The vocabulary as `icons/<meaning>.svg` (kebab-case, stroke 1.8 as `<Icon size="sm|md|lg">`;
 * Slint scales the stroke with the picture like the web does) and `ui/icons.slint` with `Icons`.
 * shortcut: one stroke for every size; xs (2) and xl (1.6) differ slightly, add sets if an app needs them.
 */
export function slintIcons(ICONS) {
  const files = {};
  const lines = [
    "// The suite's icon vocabulary (docs/icons.md). Generated by scripts/slint-export.mjs; do not edit.",
    "// Monochrome: colour them with `colorize`.",
    "",
    "export global Icons {",
  ];
  for (const [meaning, Glyph] of Object.entries(ICONS)) {
    const name = kebab(meaning);
    files[`${name}.svg`] =
      renderToStaticMarkup(createElement(Glyph, { size: 24, strokeWidth: 1.8 }))
        .replace(/ class="[^"]*"/, "")
        .replace(/ aria-hidden="true"/, "") + "\n";
    lines.push(`    out property <image> ${name}: @image-url("icons/${name}.svg");`);
  }
  lines.push("}", "");
  return { files, slint: lines.join("\n") };
}
