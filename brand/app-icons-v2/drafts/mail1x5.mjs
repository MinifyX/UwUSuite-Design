// Five variations of UwUMail version 1 (open envelope, letter peeking out).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));

const lg = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</linearGradient>`;

const PINK = {
  front: ["#FFA3C7", "#FF5C98", "#D9266C"],
  back: ["#D63A78", "#9E1A50"],
  fold: "#B01E5A",
  accent: "#FF7AAE",
  shadow: "#9E1A50",
};
const BERRY = {
  front: ["#F05A94", "#C81E63", "#8E1450"],
  back: ["#7E123F", "#5A0C2D"],
  fold: "#5A0C2D",
  accent: "#E0307A",
  shadow: "#5A0C2D",
};
const PALE = {
  front: ["#FFFFFF", "#FFF0F6", "#FFD6E6"],
  back: ["#FFC2D9", "#FF8DB8"],
  fold: "#E0307A",
  accent: "#FF5C98",
  shadow: "#7E123F",
};

const letter = (x, y, rot, paper = "url(#paper)", c) => `<g transform="rotate(${rot} 256 ${y + 130})">
  <rect x="${x}" y="${y}" width="288" height="270" rx="24" fill="${paper}"/>
  <rect x="${x + 36}" y="${y + 46}" width="132" height="22" rx="11" fill="${c.accent}"/>
  <rect x="${x + 36}" y="${y + 92}" width="216" height="16" rx="8" fill="#E7D8E0"/>
  <rect x="${x + 36}" y="${y + 126}" width="180" height="16" rx="8" fill="#E7D8E0"/></g>`;

function envelope({ c, rot = -8, letterRot = 4, letterY = 62, flap = false, stack = false }) {
  const defs =
    lg("paper", [
      [0, "#FFFFFF"],
      [1, "#F1E9EE"],
    ]) +
    lg("paper2", [
      [0, "#FFE9F1"],
      [1, "#FFD0E2"],
    ]) +
    lg("front", [
      [0, c.front[0]],
      [0.55, c.front[1]],
      [1, c.front[2]],
    ]) +
    lg("back", [
      [0, c.back[0]],
      [1, c.back[1]],
    ]) +
    lg("shine", [
      [0, "#FFFFFF", 0.55],
      [1, "#FFFFFF", 0],
    ]) +
    `<filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>`;
  const body = `<g transform="rotate(${rot} 256 270)">
    <ellipse cx="256" cy="440" rx="180" ry="22" fill="${c.shadow}" opacity="0.25" filter="url(#soft)"/>
    ${flap ? `<path d="M52 198 L226 70 a50 50 0 0 1 60 0 L460 198Z" fill="url(#back)"/>` : ""}
    <rect x="52" y="150" width="408" height="280" rx="48" fill="url(#back)"/>
    ${stack ? letter(112, letterY + 10, letterRot - 12, "url(#paper2)", c) : ""}
    ${letter(112, letterY, letterRot, "url(#paper)", c)}
    <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222 V382 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#front)"/>
    <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linejoin="round"/>
    <path d="M78 420 L214 330 M434 420 L298 330" stroke="${c.fold}" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>
    <path d="M70 236 L222 334 a56 56 0 0 0 68 0 L442 236 V270 L290 366 a56 56 0 0 1 -68 0 L70 270Z" fill="url(#shine)" opacity="0.5"/>
  </g>`;
  return { defs, body };
}

const V = {
  "a-gerade-offen": { env: { c: PINK, rot: 0, letterRot: 0, letterY: 70, flap: true }, tile: ["#FFF6FA", "#FFD9E8"] },
  "b-schwung": { env: { c: PINK, rot: -14, letterRot: 12, letterY: 44 }, tile: ["#FFF6FA", "#FFD9E8"] },
  "c-beere": { env: { c: BERRY, rot: -8, letterRot: 4, letterY: 62 }, tile: ["#FFF2F7", "#FFC9DD"] },
  "d-stapel": { env: { c: PINK, rot: -6, letterRot: 8, letterY: 52, stack: true }, tile: ["#FFF6FA", "#FFD9E8"] },
  "e-kraeftige-kachel": {
    env: { c: PALE, rot: -8, letterRot: 4, letterY: 62 },
    tile: ["#FF8FBA", "#C8155F"],
    tileAlways: true,
  },
};

for (const [n, v] of Object.entries(V)) {
  const e = envelope(v.env);
  const tileDefs = lg(
    "tile",
    [
      [0, v.tile[0]],
      [1, v.tile[1]],
    ],
    0.2,
    0,
    0.8,
    1,
  );
  const tile = `<rect width="512" height="512" rx="116" fill="url(#tile)"/><g transform="translate(256 262) scale(0.74) translate(-256 -256)">${e.body}</g>`;
  const wrap = (b) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${e.defs}${tileDefs}</defs>${b}</svg>\n`;
  writeFileSync(join(dir, `mail1-${n}-tile.svg`), wrap(tile));
  writeFileSync(join(dir, `mail1-${n}.svg`), wrap(v.tileAlways ? tile : e.body));
}

const D = "file:///" + dir.replace(/\\/g, "/") + "/";
const cell = (bg, n) =>
  `<div style="background:${bg};padding:8px;display:flex;align-items:center;gap:10px;justify-content:center">${[
    16, 24, 32, 48,
  ]
    .map((s) => `<img width=${s} height=${s} src="${D}mail1-${n}.svg">`)
    .join("")}</div>`;
let h = `<html><body style="margin:0;font-family:Segoe UI,sans-serif;background:#fff"><div style="display:grid;grid-template-columns:repeat(5,210px);gap:12px;padding:12px">`;
for (const n of Object.keys(V))
  h += `<div><div style="font-weight:700;font-size:14px;padding-bottom:6px">${n.replace(/-/g, " ")}</div><img width=180 src="${D}mail1-${n}-tile.svg" style="display:block;margin:0 auto 8px">${cell("#202020", n)}${cell("#EEEEEE", n)}</div>`;
writeFileSync(join(dir, "mail1x5.html"), h + "</div></body></html>");
console.log("ok");
