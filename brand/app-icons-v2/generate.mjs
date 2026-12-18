// All UwUSuite app icons in the style of UwUMail variant a: pink soft-gradient object, white "paper" part,
// light from the top, soft contact shadow, pale pink tile. No faces, no sparkles, no hearts.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));
const out = join(dir, "icons");
mkdirSync(out, { recursive: true });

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
  lg("metal", [
    [0, "#F6EEF2"],
    [1, "#B99AAB"],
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
const lines = (x, y, rows) =>
  rows
    .map(([dx, w, c], i) => `<rect x="${x + dx}" y="${y + i * 38}" width="${w}" height="18" rx="9" fill="${c}"/>`)
    .join("");
const G = "#E7D8E0",
  P = "#FF7AAE";
const phone = (x, y, w = 180, h = 300, inner = "") => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.21}" fill="url(#front)"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h * 0.27}" rx="${w * 0.21}" fill="url(#shine)" opacity="0.4"/>
  <rect x="${x + w * 0.1}" y="${y + h * 0.1}" width="${w * 0.8}" height="${h * 0.81}" rx="${w * 0.12}" fill="url(#paper)"/>
  <rect x="${x + w / 2 - w * 0.15}" y="${y + h * 0.04}" width="${w * 0.3}" height="${h * 0.033}" rx="5" fill="#9E1A50" opacity="0.6"/>${inner}`;

const APPS = {
  uwumail: `${shadow()}
    <path d="M52 198 L226 70 a50 50 0 0 1 60 0 L460 198Z" fill="url(#back)"/>
    <rect x="52" y="150" width="408" height="280" rx="48" fill="url(#back)"/>
    <rect x="112" y="70" width="288" height="270" rx="24" fill="url(#paper)"/>
    ${lines(148, 116, [
      [0, 132, P],
      [0, 216, G],
      [0, 180, G],
    ])}
    <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222 V382 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#front)"/>
    <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linejoin="round"/>
    <path d="M78 420 L214 330 M434 420 L298 330" stroke="#B01E5A" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>
    <path d="M70 236 L222 334 a56 56 0 0 0 68 0 L442 236 V270 L290 366 a56 56 0 0 1 -68 0 L70 270Z" fill="url(#shine)" opacity="0.5"/>`,

  uwufiles: `${shadow()}
    <path d="M52 140 a44 44 0 0 1 44 -44 h112 a34 34 0 0 1 26 12 l30 34 h154 a42 42 0 0 1 42 42 v234 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#back)"/>
    <rect x="52" y="168" width="408" height="262" rx="46" fill="url(#front)"/>
    <path d="M96 170 H416" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round"/>
    <rect x="70" y="178" width="372" height="64" rx="32" fill="url(#shine)" opacity="0.45"/>`,

  uwunotes: `${shadow(250)}
    <rect x="76" y="64" width="340" height="376" rx="44" fill="url(#front)"/>
    <rect x="76" y="64" width="340" height="120" rx="44" fill="url(#shine)" opacity="0.35"/>
    <rect x="112" y="104" width="268" height="300" rx="22" fill="url(#paper)"/>
    ${lines(144, 146, [
      [0, 84, P],
      [32, 150, G],
      [32, 96, "#FFB3CF"],
      [0, 170, G],
      [32, 120, G],
    ])}
    ${[140, 206, 272, 338].map((x) => `<rect x="${x}" y="38" width="26" height="58" rx="13" fill="url(#metal)" stroke="#C9B3BF" stroke-width="3"/>`).join("")}
    <g transform="rotate(-42 370 380)">
      <path d="M300 358 L254 380 L300 402Z" fill="#FFE3C8"/><path d="M270 372 L254 380 L270 388Z" fill="#43173A"/>
      <rect x="298" y="358" width="140" height="44" rx="6" fill="url(#back)"/>
      <rect x="298" y="358" width="140" height="14" rx="6" fill="#fff" opacity="0.3"/>
      <rect x="436" y="358" width="22" height="44" fill="url(#metal)"/>
      <rect x="456" y="358" width="30" height="44" rx="12" fill="#FFB3CF"/>
    </g>`,

  uwulock: `${shadow()}
    <path d="M160 240 V176 a96 96 0 0 1 192 0 V240" fill="none" stroke="url(#metal)" stroke-width="48" stroke-linecap="round"/>
    <path d="M150 196 V176 a106 106 0 0 1 60 -95" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
    <rect x="80" y="214" width="352" height="224" rx="56" fill="url(#front)"/>
    <rect x="80" y="214" width="352" height="80" rx="40" fill="url(#shine)" opacity="0.45"/>
    <path d="M124 218 H388" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round"/>
    <circle cx="256" cy="312" r="32" fill="url(#back)"/>
    <path d="M238 322 h36 l10 62 a8 8 0 0 1 -8 9 h-40 a8 8 0 0 1 -8 -9Z" fill="url(#back)"/>`,

  uwussh: `${shadow()}
    <rect x="44" y="80" width="424" height="348" rx="48" fill="url(#front)"/>
    <rect x="44" y="80" width="424" height="90" rx="45" fill="url(#shine)" opacity="0.4"/>
    ${[92, 126, 160].map((x) => `<circle cx="${x}" cy="120" r="11" fill="#fff" opacity="0.75"/>`).join("")}
    <rect x="76" y="152" width="360" height="244" rx="26" fill="url(#screen)"/>
    <path d="M124 216 L184 260 L124 304" fill="none" stroke="#FF8DB8" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="208" y="288" width="96" height="26" rx="13" fill="#FFFFFF"/>`,

  uwurdp: `${shadow(256, 452, 150)}
    <path d="M214 372 h84 l18 56 h-120Z" fill="url(#back)"/>
    <rect x="150" y="420" width="212" height="24" rx="12" fill="url(#back)"/>
    <rect x="40" y="68" width="432" height="316" rx="44" fill="url(#front)"/>
    <rect x="40" y="68" width="432" height="70" rx="35" fill="url(#shine)" opacity="0.35"/>
    <rect x="70" y="98" width="372" height="248" rx="24" fill="url(#paper)"/>
    <rect x="104" y="132" width="210" height="150" rx="16" fill="url(#paper2)"/>
    <path d="M104 148 a16 16 0 0 1 16 -16 h178 a16 16 0 0 1 16 16 v16 h-210Z" fill="${P}"/>
    <path d="M300 190 V318 L332 288 L356 338 L378 328 L354 280 L398 276Z" fill="#43173A" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`,

  uwumirror: `${shadow(256, 450, 200)}
    <rect x="196" y="70" width="280" height="200" rx="30" fill="url(#back)"/>
    <rect x="214" y="88" width="244" height="164" rx="16" fill="url(#paper2)"/>
    <rect x="244" y="112" width="96" height="66" rx="12" fill="${P}"/>
    <rect x="244" y="192" width="120" height="14" rx="7" fill="#fff"/>
    ${phone(40, 160, 160, 276, `<rect x="66" y="214" width="108" height="72" rx="12" fill="${P}"/><rect x="66" y="300" width="84" height="14" rx="7" fill="${G}"/>`)}
    <path d="M232 380 C300 380 330 350 336 300" fill="none" stroke="url(#back)" stroke-width="24" stroke-linecap="round"/>
    <path d="M308 312 L338 274 L366 314Z" fill="#B01E5A" stroke="#B01E5A" stroke-width="10" stroke-linejoin="round"/>`,

  uwukeygen: `${shadow(256, 452, 160)}
    <g transform="translate(256 256) scale(1.12) rotate(-38) translate(-256 -256)">
      <path fill-rule="evenodd" fill="url(#front)" d="M40 256 a112 112 0 1 0 224 0 a112 112 0 1 0 -224 0Z M108 256 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0Z"/>
      <path d="M262 232 H448 a24 24 0 0 1 24 24 a24 24 0 0 1 -24 24 H262Z" fill="url(#front)"/>
      <rect x="360" y="262" width="34" height="62" rx="10" fill="url(#back)"/>
      <rect x="414" y="262" width="34" height="84" rx="10" fill="url(#back)"/>
      <path d="M262 232 H448 a24 24 0 0 1 24 24 a24 24 0 0 1 -24 24 H262Z" fill="url(#front)"/>
      <path d="M72 232 a88 88 0 0 1 120 -82" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>
      <path d="M280 240 H440" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>
    </g>`,

  uwumouse: `${shadow()}
    <path d="M70 256 L118 214 M70 256 L118 298 M442 256 L394 214 M442 256 L394 298" stroke="url(#back)" stroke-width="22" stroke-linecap="round"/>
    <rect x="156" y="60" width="200" height="376" rx="100" fill="url(#front)"/>
    <path d="M256 66 V190 M162 190 H350" stroke="#9E1A50" stroke-opacity="0.35" stroke-width="7" stroke-linecap="round"/>
    <rect x="240" y="104" width="32" height="64" rx="16" fill="url(#paper)"/>
    <path d="M190 130 a90 90 0 0 1 44 -58" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>
    <rect x="168" y="200" width="60" height="200" rx="30" fill="url(#shine)" opacity="0.35"/>`,
};

const wrap = (b) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${DEFS}</defs>${b}</svg>\n`;
for (const [n, body] of Object.entries(APPS)) {
  writeFileSync(join(out, `${n}-taskbar-icon.svg`), wrap(body));
  writeFileSync(
    join(out, `${n}-app-icon.svg`),
    wrap(
      `<rect width="512" height="512" rx="116" fill="url(#tile)"/><g transform="translate(256 262) scale(0.74) translate(-256 -256)">${body}</g>`,
    ),
  );
}

const D = "file:///" + out.replace(/\\/g, "/") + "/";
const names = Object.keys(APPS);
const label = (n) => ({ uwussh: "UwUSSH", uwurdp: "UwURDP" })[n] ?? "UwU" + n.slice(3, 4).toUpperCase() + n.slice(4);
const bar = (bg, size) =>
  `<div style="background:${bg};padding:10px 16px;display:flex;gap:${size / 2 + 6}px;align-items:center">${names
    .map((n) => `<img width=${size} height=${size} src="${D}${n}-taskbar-icon.svg">`)
    .join("")}</div>`;
let h = `<html><body style="margin:0;font-family:Segoe UI,sans-serif;background:#fff;width:1000px">
  <div style="display:grid;grid-template-columns:repeat(9,1fr);gap:8px;padding:14px">${names
    .map(
      (n) =>
        `<div style="text-align:center;font-size:12px"><img width=100 src="${D}${n}-app-icon.svg"><div>${label(n)}</div></div>`,
    )
    .join("")}</div>`;
for (const bg of ["#202020", "#EEEEEE"]) h += bar(bg, 24) + bar(bg, 32) + bar(bg, 48);
writeFileSync(join(dir, "preview.html"), h + "</body></html>");
console.log("ok");
