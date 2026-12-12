import { describe, expect, it } from "vitest";
import { ACCENTS } from "../src/lib/appearance";
import { contrast, THEMES, withAccent, type ThemeName } from "./tokens";

const SURFACES = ["--uwu-canvas", "--uwu-surface", "--uwu-elevated"];

/** [text, background] pairs that carry text. */
const TEXT: [string, string][] = [
  ...SURFACES.flatMap((bg) =>
    ["--uwu-ink", "--uwu-muted", "--uwu-accent-ink", "--uwu-danger-ink", "--uwu-success-ink", "--uwu-warning-ink"].map(
      (fg) => [fg, bg] as [string, string],
    ),
  ),
  ["--uwu-accent-ink", "--uwu-accent-tint"],
  ["--uwu-ink", "--uwu-accent-tint"],
  ["--uwu-muted", "--uwu-accent-tint"], // CommandPalette: detail and trailing text in the active row
  ["--uwu-on-accent", "--uwu-accent-solid"],
  ["--uwu-on-accent", "--uwu-accent-solid-hover"],
  ["--uwu-danger-ink", "--uwu-danger-tint"],
  ["--uwu-success-ink", "--uwu-success-tint"],
  ["--uwu-warning-ink", "--uwu-warning-tint"],
  ["--uwu-toast-ink", "--uwu-toast"],
  ["--uwu-toast-accent", "--uwu-toast"],
  ["--uwu-toast-danger", "--uwu-toast"],
  ["--uwu-window-bar-ink", "--uwu-window-bar"], // the composer header
  ["--uwu-window-bar-accent", "--uwu-window-bar"],
  ["--uwu-stage-ink", "--uwu-stage"],
  ["--uwu-stage-muted", "--uwu-stage"],
  ["--uwu-canvas", "--uwu-ink"], // tooltips
  ["--uwu-accent-solid", "--uwu-surface"], // the wordmark's "UwU", link-like text
  // Android: Material 3 surface tones carry rows, the search bar, sheets and the navigation bar.
  ...["--uwu-m3-surface", "--uwu-m3-container", "--uwu-m3-container-high"].flatMap((bg) =>
    ["--uwu-ink", "--uwu-muted", "--uwu-accent-ink", "--uwu-danger-ink"].map((fg) => [fg, bg] as [string, string]),
  ),
  ["--uwu-accent-ink", "--uwu-m3-indicator"], // the active tab, the FAB, chosen chips
  ["--uwu-ink", "--uwu-m3-indicator"],
  ...["pink", "violet", "sky", "mint", "amber", "coral"].map(
    (c) => [`--uwu-avatar-${c}-ink`, `--uwu-avatar-${c}`] as [string, string],
  ),
  // Stickerbogen (sticker.css): the ticker on tape, the chips, the highlighter mark.
  ["--uwu-tape-ink", "--uwu-tape"],
  ["--uwu-ink", "--uwu-elevated"], // .uwu-chip
  ["--uwu-accent-ink", "--uwu-accent-tint"], // .uwu-chip--beta, the .uwu-mark underlay
  ["--uwu-on-accent", "--uwu-accent-solid"], // .uwu-chip--new
  ...["--uwu-canvas", "--uwu-surface", "--uwu-elevated"].map((bg) => ["--uwu-accent-ink", bg] as [string, string]), // .uwu-mark
  ["--uwu-accent-ink", "--uwu-surface"], // .uwu-fact number
  ["--uwu-accent-ink", "--uwu-accent-tint-strong"], // dragdrop.css: a folder the drag is over
];

/** [mark, background] pairs without text: dots, outlines, switches, focus (WCAG 1.4.11, 3:1). */
const MARKS: [string, string][] = [
  ...["--uwu-accent-solid", "--uwu-control", "--uwu-danger", "--uwu-success", "--uwu-warning"].flatMap((fg) =>
    ["--uwu-canvas", "--uwu-surface"].map((bg) => [fg, bg] as [string, string]),
  ),
  // Fields and switches sit on cards and in dialogs too; they use --uwu-control at full strength.
  ["--uwu-control", "--uwu-elevated"],
  // dragdrop.css: the ring of the drop target, the ghost's count badge on the card.
  ["--uwu-accent-solid", "--uwu-accent-tint-strong"],
  // Segmented's chosen option in high contrast: an ink outline on the track (canvas), because
  // there canvas and surface are the same colour and the choice must not rely on colour alone.
  ["--uwu-ink", "--uwu-canvas"],
  // The brand pink only needs 3:1 on cards; on the canvas it is decoration (tokens.css).
  ["--uwu-accent", "--uwu-surface"],
  // Android: the on switch, the selected tab icon and sliders on M3 containers.
  ["--uwu-accent-solid", "--uwu-m3-container"],
  ["--uwu-accent-solid", "--uwu-m3-container-high"],
];

// High contrast promises 7:1 for text (WCAG AAA); everything else AA.
const TEXT_MIN: Record<ThemeName, number> = { light: 4.5, dark: 4.5, "high-light": 7, "high-dark": 7 };
// The brand pink is a mark colour by design and sits right at the 3:1 line in light mode.
const MARK_MIN = 3;

describe.each(Object.keys(THEMES) as ThemeName[])("%s theme", (name) => {
  const theme = THEMES[name] as Record<string, string>;
  const value = (token: string) => {
    const v = theme[token];
    if (!v) throw new Error(`${token} is not defined`);
    return v;
  };

  it.each(TEXT)("%s on %s is readable text", (fg, bg) => {
    // The avatar tints and the stage are not part of high contrast; they keep their AA pairs.
    const min = fg.includes("avatar") || fg.includes("stage") ? 4.5 : TEXT_MIN[name];
    expect(contrast(value(fg), value(bg))).toBeGreaterThanOrEqual(min);
  });

  it.each(MARKS)("%s on %s is visible", (fg, bg) => {
    expect(contrast(value(fg), value(bg))).toBeGreaterThanOrEqual(MARK_MIN);
  });

  it.each(SURFACES)("the focus ring is opaque and visible on %s", (bg) => {
    const ring = /^0 0 0 3px (#[0-9a-f]{6})$/i.exec(value("--uwu-focus"));
    expect(ring, "--uwu-focus must be a solid 3 px ring in a hex colour").not.toBeNull();
    expect(contrast(ring![1]!, value(bg))).toBeGreaterThanOrEqual(MARK_MIN);
  });
});

// Every accent preset keeps every pair that involves the accent, in all four themes.
const ACCENT_TOKENS = /accent|toast|window-bar|m3-indicator|focus/;
describe.each(ACCENTS.filter((a) => a !== "pink"))("accent %s", (accent) => {
  const themes = withAccent(accent);
  describe.each(Object.keys(themes) as ThemeName[])("%s theme", (name) => {
    const theme = themes[name];
    const value = (token: string) =>
      theme[token] ??
      (() => {
        throw new Error(`${token} is not defined`);
      })();
    it.each(TEXT.filter(([fg, bg]) => ACCENT_TOKENS.test(fg + bg)))("%s on %s is readable text", (fg, bg) => {
      expect(contrast(value(fg), value(bg))).toBeGreaterThanOrEqual(TEXT_MIN[name]);
    });
    it.each(MARKS.filter(([fg, bg]) => ACCENT_TOKENS.test(fg + bg)))("%s on %s is visible", (fg, bg) => {
      expect(contrast(value(fg), value(bg))).toBeGreaterThanOrEqual(MARK_MIN);
    });
    it("keeps the focus ring visible", () => {
      const ring = /^0 0 0 3px (#[0-9a-f]{6})$/i.exec(value("--uwu-focus"))![1]!;
      for (const bg of SURFACES) expect(contrast(ring, value(bg))).toBeGreaterThanOrEqual(MARK_MIN);
    });
  });
});

describe("the brand pink", () => {
  it("never follows the accent", () => {
    for (const name of Object.keys(THEMES) as ThemeName[])
      expect(withAccent("blue")[name]["--uwu-brand-pink-solid"]).toBe(THEMES[name]["--uwu-brand-pink-solid"]);
  });
  it("keeps the wordmark readable", () => {
    for (const theme of Object.values(THEMES))
      expect(contrast(theme["--uwu-brand-pink-solid"]!, theme["--uwu-surface"]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("two pinks", () => {
  it("white text on the brand pink fails, which is why buttons use pink-solid", () => {
    expect(contrast(THEMES.light["--uwu-on-accent"]!, THEMES.light["--uwu-accent"]!)).toBeLessThan(4.5);
    expect(contrast(THEMES.light["--uwu-on-accent"]!, THEMES.light["--uwu-accent-solid"]!)).toBeGreaterThanOrEqual(4.5);
  });
});
