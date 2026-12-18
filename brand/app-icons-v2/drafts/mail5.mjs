// Five UwUMail directions with volume, material and light. No faces, no sparkles, no heart.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));

const lg = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</linearGradient>`;
const COMMON =
  lg("paper", [
    [0, "#FFFFFF"],
    [1, "#F1E9EE"],
  ]) +
  lg("pink", [
    [0, "#FFA3C7"],
    [0.55, "#FF5C98"],
    [1, "#D9266C"],
  ]) +
  lg("pinkDeep", [
    [0, "#D63A78"],
    [1, "#9E1A50"],
  ]) +
  lg("shine", [
    [0, "#FFFFFF", 0.55],
    [1, "#FFFFFF", 0],
  ]) +
  lg("tileSoft", [
    [0, "#FFF6FA"],
    [1, "#FFD9E8"],
  ]) +
  `<filter id="drop" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#9E1A50" flood-opacity="0.28"/></filter>
   <filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>`;
const svg = (body, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${COMMON}${defs}</defs>${body}</svg>\n`;

const V = {
  // 1 · Puffy envelope, tilted, letter peeking out
  "1-umschlag-brief": {
    object: `<g transform="rotate(-8 256 270)">
      <ellipse cx="256" cy="440" rx="180" ry="22" fill="#9E1A50" opacity="0.25" filter="url(#soft)"/>
      <rect x="52" y="150" width="408" height="280" rx="48" fill="url(#pinkDeep)"/>
      <g transform="rotate(4 256 200)">
        <rect x="112" y="62" width="288" height="270" rx="24" fill="url(#paper)"/>
        <rect x="148" y="108" width="132" height="22" rx="11" fill="#FF7AAE"/>
        <rect x="148" y="154" width="216" height="16" rx="8" fill="#E7D8E0"/>
        <rect x="148" y="188" width="180" height="16" rx="8" fill="#E7D8E0"/>
      </g>
      <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222 V382 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#pink)"/>
      <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linejoin="round"/>
      <path d="M78 420 L214 330 M434 420 L298 330" stroke="#B01E5A" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>
      <path d="M70 236 L222 334 a56 56 0 0 0 68 0 L442 236 V270 L290 366 a56 56 0 0 1 -68 0 L70 270Z" fill="url(#shine)" opacity="0.5"/>
    </g>`,
  },
  // 2 · Liquid-glass envelope on a saturated tile
  "2-glas": {
    tile: true,
    defs:
      lg(
        "tileHot",
        [
          [0, "#FF8FBA"],
          [1, "#C8155F"],
        ],
        0.2,
        0,
        0.8,
        1,
      ) +
      lg(
        "glass",
        [
          [0, "#FFFFFF", 0.75],
          [1, "#FFFFFF", 0.28],
        ],
        0.2,
        0,
        0.7,
        1,
      ) +
      lg(
        "glassEdge",
        [
          [0, "#FFFFFF", 0.95],
          [1, "#FFFFFF", 0.35],
        ],
        0,
        0,
        1,
        1,
      ),
    object: `<rect width="512" height="512" rx="116" fill="url(#tileHot)"/>
      <circle cx="380" cy="120" r="120" fill="#FFB8D3" opacity="0.55" filter="url(#soft)"/>
      <circle cx="120" cy="420" r="110" fill="#A3104C" opacity="0.5" filter="url(#soft)"/>
      <g filter="url(#drop)">
        <rect x="88" y="138" width="336" height="236" rx="46" fill="url(#glass)" stroke="url(#glassEdge)" stroke-width="5"/>
        <path d="M100 162 L226 262 a48 48 0 0 0 60 0 L412 162" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M112 352 L214 276 M400 352 L298 276" stroke="#fff" stroke-opacity="0.55" stroke-width="8" stroke-linecap="round"/>
        <path d="M110 150 H402" stroke="#fff" stroke-opacity="0.9" stroke-width="4" stroke-linecap="round"/>
      </g>`,
  },
  // 3 · Folded paper plane, three lit facets
  "3-papierflieger": {
    defs:
      lg(
        "wingL",
        [
          [0, "#FFE3EE"],
          [1, "#FFB3D0"],
        ],
        0,
        0,
        1,
        1,
      ) +
      lg(
        "wingR",
        [
          [0, "#FF7AAE"],
          [1, "#E0307A"],
        ],
        0,
        0,
        1,
        1,
      ) +
      lg(
        "keel",
        [
          [0, "#B81D5E"],
          [1, "#7E123F"],
        ],
        0,
        0,
        1,
        1,
      ),
    object: `<ellipse cx="236" cy="458" rx="150" ry="18" fill="#9E1A50" opacity="0.22" filter="url(#soft)"/>
      <path d="M200 312 L246 448 L282 344 Z" fill="url(#keel)"/>
      <path d="M470 60 L40 250 L200 312 Z" fill="url(#wingL)" stroke="#FFE3EE" stroke-width="10" stroke-linejoin="round"/>
      <path d="M470 60 L200 312 L282 344 L378 384 Z" fill="url(#wingR)" stroke="#FF7AAE" stroke-width="10" stroke-linejoin="round"/>
      <path d="M470 60 L200 312" stroke="#fff" stroke-opacity="0.7" stroke-width="6" stroke-linecap="round"/>`,
  },
  // 4 · Round mailbox with flag up and a letter in the slot
  "4-briefkasten": {
    defs:
      lg("boxSide", [
        [0, "#FF86B3"],
        [1, "#D9266C"],
      ]) +
      lg("boxFront", [
        [0, "#FFC2D9"],
        [1, "#FF6FA2"],
      ]) +
      lg("flag", [
        [0, "#FFD978"],
        [1, "#F5A11C"],
      ]) +
      lg(
        "post",
        [
          [0, "#B79BAA"],
          [1, "#8C6F7E"],
        ],
        0,
        0,
        1,
        0,
      ),
    object: `<ellipse cx="256" cy="472" rx="150" ry="16" fill="#9E1A50" opacity="0.22" filter="url(#soft)"/>
      <rect x="166" y="360" width="56" height="112" rx="10" fill="url(#post)"/>
      <path d="M150 96 H352 a96 96 0 0 1 96 96 V372 H150Z" fill="url(#boxSide)"/>
      <path d="M170 108 H350 a84 84 0 0 1 84 84 V206 a84 84 0 0 0 -84 -84 H170Z" fill="#fff" opacity="0.35"/>
      <rect x="400" y="132" width="18" height="150" rx="9" fill="#C9760A"/>
      <path d="M408 130 H476 a10 10 0 0 1 10 10 V184 a10 10 0 0 1 -10 10 H408Z" fill="url(#flag)"/>
      <path d="M40 372 V196 a100 100 0 0 1 200 0 V372Z" fill="url(#boxFront)"/>
      <path d="M58 196 a82 82 0 0 1 164 0" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="8" stroke-linecap="round"/>
      <rect x="78" y="232" width="124" height="26" rx="13" fill="#9E1A50"/>
      <g transform="rotate(-10 140 210)"><rect x="96" y="160" width="100" height="84" rx="10" fill="url(#paper)"/><rect x="112" y="178" width="44" height="10" rx="5" fill="#FF7AAE"/></g>
      <rect x="78" y="244" width="124" height="14" rx="7" fill="#9E1A50"/>`,
  },
  // 5 · Puffy closed envelope whose flap corners are two soft cat ears (the UwU hint)
  "5-ohren": {
    defs:
      lg("flapG", [
        [0, "#FFD3E4"],
        [1, "#FF8DB8"],
      ]) +
      lg("ear", [
        [0, "#FF6FA2"],
        [1, "#E23A7A"],
      ]),
    object: `<ellipse cx="256" cy="450" rx="190" ry="20" fill="#9E1A50" opacity="0.25" filter="url(#soft)"/>
      <path d="M62 178 L88 70 a14 14 0 0 1 24 -6 L178 146Z" fill="url(#ear)" stroke="url(#ear)" stroke-width="20" stroke-linejoin="round"/>
      <path d="M450 178 L424 70 a14 14 0 0 0 -24 -6 L334 146Z" fill="url(#ear)" stroke="url(#ear)" stroke-width="20" stroke-linejoin="round"/>
      <path d="M96 150 L104 100 L140 136Z M416 150 L408 100 L372 136Z" fill="#FFC2D9" stroke="#FFC2D9" stroke-width="10" stroke-linejoin="round"/>
      <rect x="40" y="128" width="432" height="304" rx="56" fill="url(#pink)"/>
      <path d="M78 412 L218 300 M434 412 L294 300" stroke="#B01E5A" stroke-opacity="0.3" stroke-width="8" stroke-linecap="round"/>
      <path d="M44 162 a56 56 0 0 1 52 -34 H416 a56 56 0 0 1 52 34 L290 296 a56 56 0 0 1 -68 0Z" fill="url(#flapG)"/>
      <path d="M70 148 H442" stroke="#fff" stroke-opacity="0.8" stroke-width="6" stroke-linecap="round"/>`,
  },
};

for (const [n, v] of Object.entries(V)) {
  writeFileSync(join(dir, `mail-${n}.svg`), svg(v.object, v.defs));
  writeFileSync(
    join(dir, `mail-${n}-tile.svg`),
    v.tile
      ? svg(v.object, v.defs)
      : svg(
          `<rect width="512" height="512" rx="116" fill="url(#tileSoft)"/><g transform="translate(256 262) scale(0.74) translate(-256 -256)">${v.object}</g>`,
          v.defs,
        ),
  );
}

const D = "file:///" + dir.replace(/\\/g, "/") + "/";
const names = Object.keys(V);
const cell = (bg, n) =>
  `<div style="background:${bg};padding:8px;display:flex;align-items:center;gap:10px;justify-content:center">${[
    16, 24, 32, 48,
  ]
    .map((s) => `<img width=${s} height=${s} src="${D}mail-${n}.svg">`)
    .join("")}</div>`;
let h = `<html><body style="margin:0;font-family:Segoe UI,sans-serif;background:#fff"><div style="display:grid;grid-template-columns:repeat(5,210px);gap:12px;padding:12px">`;
for (const n of names)
  h += `<div><div style="font-weight:700;font-size:14px;padding-bottom:6px">${n.replace(/-/g, " ")}</div>
    <img width=180 src="${D}mail-${n}-tile.svg" style="display:block;margin:0 auto 8px">${cell("#202020", n)}${cell("#EEEEEE", n)}</div>`;
writeFileSync(join(dir, "mail5.html"), h + "</div></body></html>");
console.log("ok");
