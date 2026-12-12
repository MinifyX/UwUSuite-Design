import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain ESM without types
import { codemodAccent, globToRegExp, lintSource } from "../bin/lint-rules.mjs";
// @ts-expect-error plain ESM without types
import { dtcg, exportTokens } from "../scripts/tokens-export.mjs";
import { ROOT, THEMES } from "./tokens";

type Finding = { rule: string; level: string; line: number; text: string };
const rules = (text: string, file = "a.tsx", options = {}) =>
  (lintSource(text, file, options) as Finding[]).map((f) => f.rule);

describe("uwu-lint", () => {
  it("finds raw colours in code and CSS", () => {
    expect(rules(`const c = "#ff4d8d";`)).toEqual(["raw-colour"]);
    expect(rules(`a { color: rgb(1 2 3); background: #fff; }`, "a.css")).toEqual(["raw-colour", "raw-colour"]);
    expect(rules(`<div style={{ color: "oklch(0.6 0.2 350)" }} />`)).toEqual(["raw-colour"]);
  });

  it("leaves tokens, ids, anchors and comments alone", () => {
    expect(rules(`a { color: var(--uwu-ink); }`, "a.css")).toEqual([]);
    expect(rules(`<a href="#top">`)).toEqual([]);
    expect(rules(`// #ff0000 was the old red`)).toEqual([]);
    expect(rules(`/* #ff0000 */ a {}`, "a.css")).toEqual([]);
    expect(rules(`const url = "https://x.y/#abc"`)).toEqual([]);
  });

  it("finds Tailwind's palette, arbitrary colours and black or white", () => {
    expect(rules(`<p className="text-gray-500 bg-red-50 hover:border-sky-700" />`)).toEqual([
      "tailwind-palette",
      "tailwind-palette",
      "tailwind-palette",
    ]);
    expect(rules(`<p className="bg-[#123456]" />`)).toEqual(["raw-colour", "arbitrary-colour"]);
    expect(rules(`<p className="text-white" />`)).toEqual(["black-white"]);
    expect(rules(`<p className="bg-surface text-accent-ink" />`)).toEqual([]);
  });

  it("keeps the website's stickers out of apps unless told", () => {
    expect(rules(`<div className="uwu-sticker" />`)).toEqual(["stage-in-app"]);
    expect(rules(`<div className="uwu-sticker" />`, "a.tsx", { website: true })).toEqual([]);
    // The phone's bottom sheet shares the name with the sticker sheet; it is an app part.
    expect(rules(`<div className="uwu-sheet uwu-sheet-body uwu-chip-row" />`)).toEqual([]);
  });

  it("warns about the renamed pinks", () => {
    const found = lintSource(`<b className="bg-pink-solid text-on-pink" />`, "a.tsx") as Finding[];
    expect(found.map((f) => [f.rule, f.level])).toEqual([
      ["deprecated-token", "warning"],
      ["deprecated-token", "warning"],
    ]);
    expect(rules(`<b className="bg-account-pink bg-avatar-pink-ink bg-brand-pink" />`)).toEqual([]);
  });

  it("can be silenced per line, per next line, per file and per rule", () => {
    expect(rules(`const c = "#fff"; // uwu-lint-disable-line`)).toEqual([]);
    expect(rules(`// uwu-lint-disable-next-line raw-colour\nconst c = "#fff";`)).toEqual([]);
    expect(rules(`// uwu-lint-disable-next-line black-white\nconst c = "#fff";`)).toEqual(["raw-colour"]);
    expect(rules(`/* uwu-lint-disable-file */\nconst c = "#fff";`)).toEqual([]);
    expect(rules(`const c = "#fff";`, "a.ts", { off: ["raw-colour"] })).toEqual([]);
  });

  it("matches ignore globs", () => {
    expect(globToRegExp("src/editor/themes.ts").test("src/editor/themes.ts")).toBe(true);
    expect(globToRegExp("**/legacy/**").test("src/a/legacy/b/c.tsx")).toBe(true);
    expect(globToRegExp("src/*.css").test("src/a/b.css")).toBe(false);
  });
});

describe("uwu-codemod accent", () => {
  it("rewrites Tailwind names with variants and CSS custom properties", () => {
    expect(codemodAccent(`"bg-pink-solid hover:bg-pink-solid-hover text-on-pink focus-visible:ring-pink"`)).toBe(
      `"bg-accent-solid hover:bg-accent-solid-hover text-on-accent focus-visible:ring-accent"`,
    );
    expect(codemodAccent(`a { color: var(--uwu-pink-ink); border-color: var(--uwu-pink); }`)).toBe(
      `a { color: var(--uwu-accent-ink); border-color: var(--uwu-accent); }`,
    );
  });

  it("leaves account, avatar and brand pinks alone", () => {
    const text = `bg-account-pink text-avatar-pink-ink var(--uwu-brand-pink) bg-brand-pink-solid`;
    expect(codemodAccent(text)).toBe(text);
  });

  it("is idempotent", () => {
    const once = codemodAccent(`bg-pink-tint-strong text-pink-ink`);
    expect(codemodAccent(once)).toBe(once);
  });
});

describe("token export", () => {
  const files = exportTokens(join(ROOT, "src/css/tokens.css")) as Record<string, string>;

  it("writes DTCG per theme with the same values as tokens.css", () => {
    for (const theme of ["light", "dark", "high-light", "high-dark"] as const) {
      const json = JSON.parse(files[`${theme}.tokens.json`]!);
      expect(json.canvas).toEqual({ $type: "color", $value: THEMES[theme]["--uwu-canvas"] });
      expect(json["accent-solid"].$value).toBe(THEMES[theme]["--uwu-accent-solid"]);
    }
    const light = JSON.parse(files["light.tokens.json"]!);
    expect(light["space-4"]).toEqual({ $type: "dimension", $value: { value: 16, unit: "px" } });
    expect(light["duration-fast"]).toEqual({ $type: "duration", $value: { value: 150, unit: "ms" } });
    expect(light["ease-out"]).toEqual({ $type: "cubicBezier", $value: [0.2, 0.9, 0.3, 1] });
    expect(light.backdrop.$value).toBe("#1c142059");
  });

  it("writes SwiftUI and Compose constants", () => {
    expect(files["UwUTokens.swift"]).toContain("public enum Light {");
    expect(files["UwUTokens.swift"]).toMatch(/static let accentSolid = Color\(\.sRGB, red: 0\.8824/);
    expect(files["UwUTokens.kt"]).toContain("object UwUTokensHighDark {");
    expect(files["UwUTokens.kt"]).toContain("val canvas = Color(0xFFF8F4F6)");
  });

  it("skips values that only make sense in CSS", () => {
    expect(dtcg("calc(1px * 2)")).toBeNull();
    expect(dtcg("0 0 0 3px #fff")).toBeNull();
  });
});
