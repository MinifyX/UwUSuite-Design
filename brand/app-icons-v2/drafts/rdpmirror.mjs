// Variants for UwURDP (remote desktop) and UwUMirror (phone screen on the computer), in the variant-a style.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));

const lg = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</linearGradient>`;
const DEFS =
  lg("paper", [
    [0, "#FFFFFF"],
    [1, "#F1E9EE"],
  ]) +
  lg("paper2", [
    [0, "#FFE9F1"],
    [1, "#FFD0E2"],
  ]) +
  lg("front", [
    [0, "#FFA3C7"],
    [0.55, "#FF5C98"],
    [1, "#D9266C"],
  ]) +
  lg("back", [
    [0, "#D63A78"],
    [1, "#9E1A50"],
  ]) +
  lg("screen", [
    [0, "#43173A"],
    [1, "#22081B"],
  ]) +
  lg("shine", [
    [0, "#FFFFFF", 0.6],
    [1, "#FFFFFF", 0],
  ]) +
  lg(
    "rfade",
    [
      [0, "#FFFFFF"],
      [0.8, "#000000"],
    ],
    0,
    0,
    0,
    1,
  ) +
  lg(
    "tile",
    [
      [0, "#FFF6FA"],
      [1, "#FFD9E8"],
    ],
    0.2,
    0,
    0.8,
    1,
  ) +
  `<filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>`;
const shadow = (cx = 256, cy = 446, rx = 176) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="20" fill="#9E1A50" opacity="0.25" filter="url(#soft)"/>`;
const P = "#FF7AAE",
  G = "#E7D8E0",
  INK = "#43173A";
const cursor = (x, y, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 V128 L32 98 L56 148 L78 138 L54 90 L98 86Z" fill="${INK}" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`;
const monitor = (inner) => `
  <path d="M214 372 h84 l18 56 h-120Z" fill="url(#back)"/>
  <rect x="150" y="420" width="212" height="24" rx="12" fill="url(#back)"/>
  <rect x="40" y="68" width="432" height="316" rx="44" fill="url(#front)"/>
  <rect x="40" y="68" width="432" height="70" rx="35" fill="url(#shine)" opacity="0.35"/>
  <rect x="70" y="98" width="372" height="248" rx="24" fill="url(#paper)"/>${inner}`;
const phone = (x, y, w = 180, h = 300, inner = "") => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.21}" fill="url(#front)"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h * 0.27}" rx="${w * 0.21}" fill="url(#shine)" opacity="0.4"/>
  <rect x="${x + w * 0.1}" y="${y + h * 0.1}" width="${w * 0.8}" height="${h * 0.81}" rx="${w * 0.12}" fill="url(#paper)"/>
  <rect x="${x + w / 2 - w * 0.15}" y="${y + h * 0.04}" width="${w * 0.3}" height="${h * 0.033}" rx="5" fill="#9E1A50" opacity="0.6"/>${inner}`;

const RDP = {
  "r1-monitor-cursor": `${shadow(256, 452, 150)}${monitor(`
    <rect x="104" y="132" width="210" height="150" rx="16" fill="url(#paper2)"/>
    <path d="M104 148 a16 16 0 0 1 16 -16 h178 a16 16 0 0 1 16 16 v16 h-210Z" fill="${P}"/>`)}${cursor(300, 190)}`,

  "r2-fernpfeile": `${shadow(256, 452, 150)}${monitor(`
    <path d="M168 196 a96 96 0 0 1 166 -24" fill="none" stroke="${P}" stroke-width="26" stroke-linecap="round"/>
    <path d="M300 150 L344 168 L322 210Z" fill="${P}" stroke="${P}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M344 248 a96 96 0 0 1 -166 24" fill="none" stroke="url(#back)" stroke-width="26" stroke-linecap="round"/>
    <path d="M212 294 L168 276 L190 234Z" fill="#B01E5A" stroke="#B01E5A" stroke-width="10" stroke-linejoin="round"/>`)}`,

  "r3-laptop": `${shadow(256, 440, 200)}
    <rect x="80" y="74" width="352" height="262" rx="34" fill="url(#front)"/>
    <rect x="80" y="74" width="352" height="64" rx="32" fill="url(#shine)" opacity="0.35"/>
    <rect x="104" y="98" width="304" height="214" rx="18" fill="url(#paper)"/>
    <rect x="132" y="126" width="176" height="124" rx="14" fill="url(#paper2)"/>
    <path d="M132 140 a14 14 0 0 1 14 -14 h148 a14 14 0 0 1 14 14 v14 h-176Z" fill="${P}"/>
    <path d="M40 350 H472 a0 0 0 0 1 0 0 L452 404 a30 30 0 0 1 -28 20 H88 a30 30 0 0 1 -28 -20Z" fill="url(#back)"/>
    <rect x="40" y="336" width="432" height="26" rx="13" fill="url(#front)"/>
    <rect x="210" y="346" width="92" height="10" rx="5" fill="#9E1A50" opacity="0.5"/>
    ${cursor(296, 170, 0.9)}`,

  "r4-desktop-taskleiste": `${shadow(256, 452, 150)}${monitor(`
    <rect x="70" y="98" width="372" height="248" rx="24" fill="url(#paper2)"/>
    <rect x="112" y="128" width="190" height="130" rx="14" fill="url(#paper)"/>
    <path d="M112 142 a14 14 0 0 1 14 -14 h162 a14 14 0 0 1 14 14 v12 h-190Z" fill="${P}"/>
    <path d="M70 300 H442 V322 a24 24 0 0 1 -24 24 H94 a24 24 0 0 1 -24 -24Z" fill="url(#back)"/>
    ${[200, 240, 280].map((x) => `<rect x="${x}" y="311" width="26" height="26" rx="7" fill="#fff" opacity="0.85"/>`).join("")}`)}${cursor(312, 176, 0.85)}`,
};

const MIRROR = {
  "m1-handy-wellen": `${shadow(230, 452, 130)}
    ${phone(110, 72, 216, 364, `<rect x="152" y="140" width="132" height="94" rx="14" fill="${P}"/><rect x="152" y="252" width="110" height="18" rx="9" fill="${G}"/><rect x="152" y="284" width="84" height="18" rx="9" fill="${G}"/>`)}
    ${[44, 92, 140].map((r, i) => `<path d="M${352} ${254 - r} a${r} ${r} 0 0 1 0 ${2 * r}" fill="none" stroke="${i === 2 ? "url(#back)" : P}" stroke-width="20" stroke-linecap="round" opacity="${1 - i * 0.12}"/>`).join("")}`,

  "m2-spiegelbild": (() => {
    const p = phone(
      156,
      24,
      200,
      336,
      `<rect x="196" y="92" width="120" height="86" rx="14" fill="${P}"/><rect x="196" y="194" width="100" height="16" rx="8" fill="${G}"/><rect x="196" y="224" width="76" height="16" rx="8" fill="${G}"/>`,
    );
    return `<mask id="refl"><rect x="0" y="360" width="512" height="152" fill="url(#rfade)"/></mask>
      <g mask="url(#refl)" opacity="0.45"><g transform="translate(0 728) scale(1 -1)">${p}</g></g>
      <rect x="120" y="358" width="272" height="6" rx="3" fill="#9E1A50" opacity="0.25"/>
      ${p}`;
  })(),

  "m3-handy-vor-laptop": `${shadow(256, 446, 200)}
    <rect x="40" y="96" width="320" height="220" rx="30" fill="url(#back)"/>
    <rect x="60" y="116" width="280" height="180" rx="16" fill="url(#paper2)"/>
    <rect x="96" y="140" width="96" height="66" rx="12" fill="${P}" opacity="0.75"/>
    <rect x="96" y="220" width="120" height="14" rx="7" fill="#fff"/>
    <path d="M18 326 H382 L366 368 a24 24 0 0 1 -22 16 H56 a24 24 0 0 1 -22 -16Z" fill="url(#back)"/>
    ${phone(300, 132, 172, 300, `<rect x="330" y="186" width="112" height="78" rx="12" fill="${P}"/><rect x="330" y="278" width="90" height="14" rx="7" fill="${G}"/><rect x="330" y="304" width="70" height="14" rx="7" fill="${G}"/>`)}`,

  "m4-handy-pfeil-bildschirm": `${shadow(256, 450, 200)}
    <rect x="196" y="70" width="280" height="200" rx="30" fill="url(#back)"/>
    <rect x="214" y="88" width="244" height="164" rx="16" fill="url(#paper2)"/>
    <rect x="244" y="112" width="96" height="66" rx="12" fill="${P}"/>
    <rect x="244" y="192" width="120" height="14" rx="7" fill="#fff"/>
    ${phone(40, 160, 160, 276, `<rect x="66" y="214" width="108" height="72" rx="12" fill="${P}"/><rect x="66" y="300" width="84" height="14" rx="7" fill="${G}"/>`)}
    <path d="M232 380 C300 380 330 350 336 300" fill="none" stroke="url(#back)" stroke-width="24" stroke-linecap="round"/>
    <path d="M308 312 L338 274 L366 314Z" fill="#B01E5A" stroke="#B01E5A" stroke-width="10" stroke-linejoin="round"/>`,
};

const wrap = (b) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${DEFS}</defs>${b}</svg>\n`;
const all = { ...RDP, ...MIRROR };
for (const [n, b] of Object.entries(all)) {
  writeFileSync(join(dir, `rm-${n}.svg`), wrap(b));
  writeFileSync(
    join(dir, `rm-${n}-tile.svg`),
    wrap(
      `<rect width="512" height="512" rx="116" fill="url(#tile)"/><g transform="translate(256 262) scale(0.74) translate(-256 -256)">${b}</g>`,
    ),
  );
}
const D = "file:///" + dir.replace(/\\/g, "/") + "/";
const cell = (bg, n) =>
  `<div style="background:${bg};padding:8px;display:flex;align-items:center;gap:10px;justify-content:center">${[
    16, 24, 32, 48,
  ]
    .map((s) => `<img width=${s} src="${D}rm-${n}.svg">`)
    .join("")}</div>`;
const section = (title, set) =>
  `<div style="font-weight:700;font-size:16px;padding:12px 12px 0">${title}</div><div style="display:grid;grid-template-columns:repeat(4,220px);gap:12px;padding:12px">${Object.keys(
    set,
  )
    .map(
      (n) =>
        `<div><div style="font-size:13px;padding-bottom:6px">${n.replace(/-/g, " ")}</div><img width=150 src="${D}rm-${n}-tile.svg" style="display:block;margin:0 auto 8px">${cell("#202020", n)}${cell("#EEEEEE", n)}</div>`,
    )
    .join("")}</div>`;
writeFileSync(
  join(dir, "rdpmirror.html"),
  `<html><body style="margin:0;font-family:Segoe UI,sans-serif;background:#fff">${section("UwURDP", RDP)}${section("UwUMirror", MIRROR)}</body></html>`,
);
console.log("ok");
