// The rules of uwu-lint (docs/lint.md). Pure functions: a file's text in, findings out, so the
// tests can run them without touching the disk.

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTILITY =
  "bg|text|border(?:-[trblxy])?|ring|ring-offset|fill|stroke|from|via|to|outline|decoration|divide|placeholder|caret|accent|shadow";

/** The suite's renamed tokens. Since 1.23 the pinks are aliases of the accent; uwu-codemod rewrites them. */
export const DEPRECATED = [
  ["--uwu-pink-solid-hover", "--uwu-accent-solid-hover"],
  ["--uwu-pink-tint-strong", "--uwu-accent-tint-strong"],
  ["--uwu-pink-solid", "--uwu-accent-solid"],
  ["--uwu-pink-tint", "--uwu-accent-tint"],
  ["--uwu-pink-ink", "--uwu-accent-ink"],
  ["--uwu-on-pink", "--uwu-on-accent"],
  ["--uwu-pink", "--uwu-accent"],
];

export const RULES = [
  {
    id: "raw-colour",
    level: "error",
    message: "raw colour; use a token (bg-surface, text-muted, var(--uwu-…)) or add one to the package",
    // #rgb, #rgba, #rrggbb, #rrggbbaa and the CSS colour functions. Not inside a var() fallback.
    pattern:
      /(?<![\w&/-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]/gi,
  },
  {
    id: "tailwind-palette",
    level: "error",
    message: "Tailwind's own palette; the suite's colours have names (bg-accent-tint, text-danger-ink …)",
    pattern: new RegExp(`(?<![\\w-])(?:${UTILITY})-(?:${PALETTE})-(?:50|[1-9]00|950)\\b`, "g"),
  },
  {
    id: "arbitrary-colour",
    level: "error",
    message: "arbitrary colour value in a class; use a token",
    pattern: new RegExp(`(?<![\\w-])(?:${UTILITY})-\\[(?:#|rgb|hsl|oklch|color-mix)`, "gi"),
  },
  {
    id: "black-white",
    level: "warning",
    message: "plain black or white does not follow the theme; use ink, surface, on-accent …",
    pattern: new RegExp(`(?<![\\w-])(?:${UTILITY})-(?:black|white)\\b`, "g"),
  },
  {
    id: "stage-in-app",
    level: "error",
    message: "level 3 (website) style in an app; stickers, tape and the dot grid stay on the website",
    pattern:
      /(?<![\w-])uwu-(?:sticker|tape|chip|dotgrid|fact|tilt)(?![\w-])|--uwu-(?:tape|dot|sticker-edge|sticker-shadow|tilt)(?![\w-])|sticker\.css/g,
    unless: (options) => options.website,
  },
  {
    id: "deprecated-token",
    level: "warning",
    message: "renamed in 1.23; run `uwu-codemod accent`",
    pattern:
      /(?<![\w-])(?:(?:bg|text|border(?:-[trblxy])?|ring|fill|stroke|caret|outline|decoration|divide|from|via|to)-(?:pink(?:-solid(?:-hover)?|-ink|-tint(?:-strong)?)?|on-pink)|--uwu-(?:on-pink|pink(?:-solid(?:-hover)?|-ink|-tint(?:-strong)?)?))(?![\w-])/g,
  },
];

const EXTENSIONS = /\.(?:[cm]?[jt]sx?|css|scss|html|vue|svelte|astro)$/;
export const isLintable = (file) => EXTENSIONS.test(file) && !/\.d\.ts$/.test(file);

/** Turns `src/styles/code.css` or `**\/legacy/**` into a RegExp over forward-slash paths. */
export function globToRegExp(glob) {
  let out = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      out += ".*";
      i++;
      if (glob[i + 1] === "/") i++;
    } else if (c === "*") out += "[^/]*";
    else if (c === "?") out += "[^/]";
    else out += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`(^|/)${out}$`);
}

function stripComments(line, state, css) {
  // Keeps columns: comments become spaces. Handles /* */ across lines and // outside CSS.
  let out = "";
  for (let i = 0; i < line.length; i++) {
    if (state.block) {
      if (line[i] === "*" && line[i + 1] === "/") {
        state.block = false;
        out += "  ";
        i++;
      } else out += " ";
    } else if (line[i] === "/" && line[i + 1] === "*") {
      state.block = true;
      out += "  ";
      i++;
    } else if (!css && line[i] === "/" && line[i + 1] === "/" && line[i - 1] !== ":") {
      out += " ".repeat(line.length - i);
      break;
    } else out += line[i];
  }
  return out;
}

/**
 * The findings in one file: `{ rule, level, line, column, text, message }`.
 * `// uwu-lint-disable-line [rule]` and `uwu-lint-disable-next-line [rule]` silence one line;
 * `uwu-lint-disable-file [rule]` the whole file.
 */
export function lintSource(text, file = "file.tsx", options = {}) {
  const css = /\.(?:s?css)$/.test(file);
  const lines = text.split(/\r?\n/);
  const fileOff = /uwu-lint-disable-file(?:\s+([\w,-]+))?/.exec(text);
  const off = (comment, rule) => comment && (!comment[1] || comment[1].split(",").includes(rule));
  const rules = RULES.filter((r) => !(r.unless && r.unless(options)) && !(options.off || []).includes(r.id));
  const findings = [];
  const state = { block: false };
  lines.forEach((raw, index) => {
    const code = stripComments(raw, state, css);
    const here = /uwu-lint-disable-line(?:\s+([\w,-]+))?/.exec(raw);
    const above = index > 0 ? /uwu-lint-disable-next-line(?:\s+([\w,-]+))?/.exec(lines[index - 1]) : null;
    for (const rule of rules) {
      if (off(fileOff, rule.id) || off(here, rule.id) || off(above, rule.id)) continue;
      for (const match of code.matchAll(rule.pattern)) {
        findings.push({
          rule: rule.id,
          level: rule.level,
          line: index + 1,
          column: match.index + 1,
          text: match[0],
          message: rule.message,
        });
      }
    }
  });
  return findings;
}

/** The rewrites of `uwu-codemod accent`: tokens and Tailwind names from pink to accent. */
export function codemodAccent(text) {
  let out = text;
  for (const [from, to] of DEPRECATED) out = out.replace(new RegExp(`${from}(?![\\w-])`, "g"), to);
  // Tailwind names: bg-pink-solid → bg-accent-solid, text-on-pink → text-on-accent, bg-pink → bg-accent.
  out = out.replace(
    /(?<![\w-])((?:[\w-]+:)*-?(?:bg|text|border(?:-[trblxy])?|ring|fill|stroke|caret|outline|decoration|divide|from|via|to|shadow))-(on-pink|pink(?:-solid(?:-hover)?|-ink|-tint(?:-strong)?)?)(?=[\s"'`/:)\]}]|$)/gm,
    (_, prefix, name) => `${prefix}-${name.replace("pink", "accent")}`,
  );
  return out;
}
