// Five UwUFiles variants that stay apart from UwUMail (pink box with paper on top).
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
  lg("pale", [
    [0, "#FFFFFF"],
    [0.6, "#FFEFF5"],
    [1, "#FFD3E4"],
  ]) +
  lg("amberF", [
    [0, "#FFE29A"],
    [0.55, "#FFB83D"],
    [1, "#E8890C"],
  ]) +
  lg("amberB", [
    [0, "#E99A1C"],
    [1, "#B86A06"],
  ]) +
  lg("shine", [
    [0, "#FFFFFF", 0.6],
    [1, "#FFFFFF", 0],
  ]) +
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
const backFolder = (f, y = 96) =>
  `<path d="M52 ${y + 44} a44 44 0 0 1 44 -44 h112 a34 34 0 0 1 26 12 l30 34 h154 a42 42 0 0 1 42 42 v${330 - y} a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#${f})"/>`;

const V = {
  // 1 · closed folder: the big tab is the silhouette, no paper at all
  "1-geschlossen": `${shadow()}
    ${backFolder("back")}
    <rect x="52" y="168" width="408" height="262" rx="46" fill="url(#front)"/>
    <path d="M96 170 H416" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round"/>
    <rect x="70" y="178" width="372" height="64" rx="32" fill="url(#shine)" opacity="0.45"/>`,

  // 2 · open folder: the front flap falls forward (wide trapezoid), papers stand inside
  "2-offen": `${shadow(256, 450, 196)}
    ${backFolder("back", 86)}
    <rect x="98" y="104" width="290" height="230" rx="18" fill="url(#paper2)" transform="rotate(-7 243 219)"/>
    <rect x="122" y="92" width="286" height="236" rx="18" fill="url(#paper)" transform="rotate(5 265 210)"/>
    <path d="M86 218 H426 a30 30 0 0 1 29 37 L434 400 a44 44 0 0 1 -43 34 H121 a44 44 0 0 1 -43 -34 L57 255 a30 30 0 0 1 29 -37Z" fill="url(#front)"/>
    <path d="M90 220 H422" stroke="#fff" stroke-opacity="0.65" stroke-width="7" stroke-linecap="round"/>
    <path d="M72 236 H440 L432 290 H80Z" fill="url(#shine)" opacity="0.45"/>`,

  // 3 · two folders behind each other, tabs at different places
  "3-zwei-ordner": `${shadow()}
    <g transform="translate(36 -36) scale(0.86) translate(41 41)" opacity="1">
      ${backFolder("paper2")}
      <rect x="52" y="168" width="408" height="262" rx="46" fill="url(#pale)"/>
    </g>
    <g transform="translate(-18 40) scale(0.9) translate(28 26)">
      <path d="M52 140 a44 44 0 0 1 44 -44 h112 a34 34 0 0 1 26 12 l30 34 h154 a42 42 0 0 1 42 42 v234 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#back)"/>
      <rect x="52" y="168" width="408" height="262" rx="46" fill="url(#front)"/>
      <path d="M96 170 H416" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round"/>
      <rect x="70" y="178" width="372" height="64" rx="32" fill="url(#shine)" opacity="0.45"/>
    </g>`,

  // 4 · inverse: pale folder with a pink tab, so it reads light where Mail reads pink
  "4-hell": `${shadow()}
    <path d="M52 140 a44 44 0 0 1 44 -44 h112 a34 34 0 0 1 26 12 l30 34 h154 a42 42 0 0 1 42 42 v234 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#back)"/>
    <rect x="52" y="168" width="408" height="262" rx="46" fill="url(#pale)"/>
    <rect x="52" y="168" width="408" height="262" rx="46" fill="none" stroke="#E0307A" stroke-opacity="0.25" stroke-width="6"/>
    <rect x="196" y="236" width="120" height="30" rx="15" fill="#FF7AAE"/>`,

  // 5 · amber folder: same material, own colour
  "5-amber": `${shadow()}
    ${backFolder("amberB")}
    <rect x="98" y="112" width="290" height="200" rx="18" fill="url(#paper)" transform="rotate(-4 243 212)"/>
    <rect x="52" y="168" width="408" height="262" rx="46" fill="url(#amberF)"/>
    <path d="M96 170 H416" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round"/>
    <rect x="70" y="178" width="372" height="64" rx="32" fill="url(#shine)" opacity="0.45"/>`,
};

const wrap = (b) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${DEFS}</defs>${b}</svg>\n`;
for (const [n, b] of Object.entries(V)) {
  writeFileSync(join(dir, `files-${n}.svg`), wrap(b));
  writeFileSync(
    join(dir, `files-${n}-tile.svg`),
    wrap(
      `<rect width="512" height="512" rx="116" fill="url(#tile)"/><g transform="translate(256 262) scale(0.74) translate(-256 -256)">${b}</g>`,
    ),
  );
}
const D = "file:///" + dir.replace(/\\/g, "/") + "/";
const M = D + "suite/uwumail-";
const cell = (bg, n) =>
  `<div style="background:${bg};padding:8px;display:flex;align-items:center;gap:8px;justify-content:center">${[
    24, 32, 48,
  ]
    .map(
      (s) =>
        `<img width=${s} src="${M}taskbar-icon.svg"><img width=${s} src="${D}files-${n}.svg"><span style="width:6px"></span>`,
    )
    .join("")}</div>`;
let h = `<html><body style="margin:0;font-family:Segoe UI,sans-serif;background:#fff"><div style="display:grid;grid-template-columns:repeat(5,250px);gap:12px;padding:12px">`;
for (const n of Object.keys(V))
  h += `<div><div style="font-weight:700;font-size:14px;padding-bottom:6px">${n.replace(/-/g, " ")}</div>
  <div style="display:flex;gap:8px;justify-content:center;margin-bottom:8px"><img width=110 src="${M}app-icon.svg"><img width=110 src="${D}files-${n}-tile.svg"></div>${cell("#202020", n)}${cell("#EEEEEE", n)}</div>`;
writeFileSync(join(dir, "files5.html"), h + "</div></body></html>");
console.log("ok");
