// All UwUSuite app icons as stickers: the v2 objects (soft pastel pink gradients, white "paper" part, light from the top)
// with a dark outline and a white die-cut edge, on the pale pink tile with one or two sparkles or a heart.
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
    [1, "#F0EFF4"],
  ]) +
  lg("paper2", [
    [0, "#FFFFFF"],
    [1, "#FFE9F1"],
  ]) +
  lg("front", [
    [0, "#FFD9E6"],
    [0.55, "#FFB0CC"],
    [1, "#F285AC"],
  ]) +
  lg("back", [
    [0, "#E27FA4"],
    [1, "#B25478"],
  ]) +
  lg("metal", [
    [0, "#F4F3F8"],
    [1, "#A3A1B3"],
  ]) +
  lg("screen", [
    [0, "#2B2A38"],
    [1, "#17161F"],
  ]) +
  lg("shine", [
    [0, "#FFFFFF", 0.6],
    [1, "#FFFFFF", 0],
  ]) +
  lg(
    "tile",
    [
      [0, "#FFF8FB"],
      [1, "#FFE3EE"],
    ],
    0.2,
    0,
    0.8,
    1,
  ) +
  lg("mint", [
    [0, "#D2F9E3"],
    [1, "#6FE3A4"],
  ]) +
  lg("gold", [
    [0, "#FFE9A6"],
    [1, "#FFC94A"],
  ]) +
  // Drop shadow under the white die-cut edge. The region is fixed and covers the whole canvas at every scale used
  // below: percentages count from the shape without its stroke, which cut the edge and shadow off flat shapes.
  `<filter id="shadow" filterUnits="userSpaceOnUse" x="-128" y="-128" width="768" height="768">
    <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#3A2B45" flood-opacity="0.25"/></filter>` +
  // The hearts on the tile are a stronger pink than the objects, or they would get lost.
  lg("heart", [
    [0, "#FFA9C8"],
    [1, "#FF6B9D"],
  ]);
// The sticker: the white die-cut edge (with its shadow) and the dark outline are the object's own shapes, painted
// behind it in one colour with a wide round stroke. Unlike a feMorphology filter, which grows the shape with a square
// and leaves stair steps and square corners, this keeps every edge round, smooth and equally thick at any size.
// Shine overlays are left out so they never widen the silhouette.
const silhouette = (body, color, width) =>
  `<g fill="${color}" stroke="${color}" stroke-linejoin="round" stroke-linecap="round">${body
    .replace(/<(?:rect|path|circle|ellipse)\b[^>]*url\(#shine\)[^>]*\/>/g, "")
    .replace(/<(rect|path|circle|ellipse|g)\b([^>]*?)(\/?)>/g, (_, tag, attrs, end) => {
      // A stroked part (a shackle, a line) grows by its own stroke; a sparkle or heart scaled on its own keeps the
      // same edge as everything else.
      const own = /\sstroke="(?!none)/.test(attrs) ? Number(/\sstroke-width="([\d.]+)"/.exec(attrs)?.[1] ?? 1) : 0;
      const k = Number(/scale\(([\d.]+)\)/.exec(attrs)?.[1] ?? 1);
      const rest = attrs.replace(
        /\s(?:fill(?!="none")|fill-opacity|stroke|stroke-width|stroke-opacity|stroke-linejoin|stroke-linecap|opacity)="[^"]*"/g,
        "",
      );
      return tag === "g" ? `<g${rest}>` : `<${tag}${rest} stroke-width="${own + width / k}"${end}>`;
    })}</g>`;
const sticker = (body) =>
  `<g filter="url(#shadow)">${silhouette(body, "#FFFFFF", 46)}</g>${silhouette(body, "#2F2438", 10)}${body}`;
// Inner outlines, the same ink as the outer one.
const O = `stroke="#2F2438" stroke-width="10" stroke-linejoin="round"`;
const spark = (x, y, s) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20 Q3 -3 20 0 Q3 3 0 20 Q-3 3 -20 0 Q-3 -3 0 -20Z" fill="url(#gold)" stroke="#2F2438" stroke-width="${5 / s}" stroke-linejoin="round"/>`;
const heart = (x, y, s) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6 C-14 -12 -40 2 -26 22 L0 46 L26 22 C40 2 14 -12 0 6Z" fill="url(#heart)" stroke="#2F2438" stroke-width="${8 / s}" stroke-linejoin="round"/>`;
// A white check with the ink outline around it.
const check = (d, w = 30) =>
  `<path d="${d}" fill="none" stroke="#2F2438" stroke-width="${w + 22}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const lines = (x, y, rows) =>
  rows
    .map(([dx, w, c], i) => `<rect x="${x + dx}" y="${y + i * 38}" width="${w}" height="18" rx="9" fill="${c}"/>`)
    .join("");
const G = "#DEDCE6",
  P = "#FF9DC0";
const phone = (x, y, w = 180, h = 300, inner = "") => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.21}" fill="url(#front)" ${O}/>
  <rect x="${x}" y="${y}" width="${w}" height="${h * 0.27}" rx="${w * 0.21}" fill="url(#shine)" opacity="0.4"/>
  <rect x="${x + w * 0.1}" y="${y + h * 0.1}" width="${w * 0.8}" height="${h * 0.81}" rx="${w * 0.12}" fill="url(#paper)" ${O}/>
  <rect x="${x + w / 2 - w * 0.15}" y="${y + h * 0.04}" width="${w * 0.3}" height="${h * 0.033}" rx="5" fill="#B25478" opacity="0.6"/>${inner}`;

const APPS = {
  // 2 × 2 app tiles, tipped a little: every app of the suite in one place.
  uwusuite: `<g transform="rotate(-6 256 256)">
      <rect x="92" y="92" width="152" height="152" rx="42" fill="url(#front)" ${O}/>
      <rect x="92" y="92" width="152" height="52" rx="26" fill="url(#shine)" opacity="0.45"/>
      <path transform="translate(168 146) scale(1.25)" d="M0 6 C-14 -12 -40 2 -26 22 L0 46 L26 22 C40 2 14 -12 0 6Z" fill="url(#paper)" stroke="#2F2438" stroke-width="6.4" stroke-linejoin="round"/>
      <rect x="268" y="92" width="152" height="152" rx="42" fill="url(#paper)" ${O}/>
      ${lines(300, 130, [
        [0, 72, P],
        [0, 88, G],
        [0, 56, G],
      ])}
      <rect x="92" y="268" width="152" height="152" rx="42" fill="url(#back)" ${O}/>
      <path d="M128 312 L162 340 L128 368" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="176" y="358" width="40" height="20" rx="10" fill="#fff"/>
      <rect x="268" y="268" width="152" height="152" rx="42" fill="url(#paper2)" ${O}/>
      ${spark(344, 344, 2.1)}
    </g>`,

  uwumail: `<path d="M52 198 L226 70 a50 50 0 0 1 60 0 L460 198Z" fill="url(#back)"/>
    <rect x="52" y="150" width="408" height="280" rx="48" fill="url(#back)"/>
    <rect x="112" y="70" width="288" height="270" rx="24" fill="url(#paper)" ${O}/>
    ${lines(148, 116, [
      [0, 132, P],
      [0, 216, G],
      [0, 180, G],
    ])}
    <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222 V382 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#front)" ${O}/>
    <path d="M52 222 L222 332 a56 56 0 0 0 68 0 L460 222" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linejoin="round"/>
    <path d="M78 420 L214 330 M434 420 L298 330" stroke="#E27FA4" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>
    <path d="M70 236 L222 334 a56 56 0 0 0 68 0 L442 236 V270 L290 366 a56 56 0 0 1 -68 0 L70 270Z" fill="url(#shine)" opacity="0.5"/>`,

  uwufiles: `<path d="M52 140 a44 44 0 0 1 44 -44 h112 a34 34 0 0 1 26 12 l30 34 h154 a42 42 0 0 1 42 42 v234 a48 48 0 0 1 -48 48 H100 a48 48 0 0 1 -48 -48Z" fill="url(#back)"/>
    <rect x="52" y="168" width="408" height="262" rx="46" fill="url(#front)" ${O}/>
    <path d="M96 170 H416" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round"/>
    <rect x="70" y="178" width="372" height="64" rx="32" fill="url(#shine)" opacity="0.45"/>`,

  uwudocs: `<rect x="168" y="60" width="270" height="340" rx="36" fill="url(#back)" transform="rotate(9 303 230)"/>
    <path d="M92 104 a44 44 0 0 1 44 -44 H300 L392 152 V404 a44 44 0 0 1 -44 44 H136 a44 44 0 0 1 -44 -44Z" fill="url(#front)" ${O}/>
    <path d="M300 60 V118 a34 34 0 0 0 34 34 H392Z" fill="url(#paper2)" ${O}/>
    <rect x="112" y="78" width="168" height="56" rx="28" fill="url(#shine)" opacity="0.45"/>
    <rect x="132" y="186" width="220" height="214" rx="24" fill="url(#paper)" ${O}/>
    ${lines(162, 222, [
      [0, 108, P],
      [0, 160, G],
      [0, 128, G],
      [0, 72, G],
    ])}
    <circle cx="384" cy="398" r="74" fill="url(#paper)" ${O}/>
    <path d="M346 400 L372 426 L420 372" fill="none" stroke="#F285AC" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`,

  uwunotes: `<rect x="76" y="64" width="340" height="376" rx="44" fill="url(#front)"/>
    <rect x="76" y="64" width="340" height="120" rx="44" fill="url(#shine)" opacity="0.35"/>
    <rect x="112" y="104" width="268" height="300" rx="22" fill="url(#paper)" ${O}/>
    ${lines(144, 146, [
      [0, 84, P],
      [32, 150, G],
      [32, 96, "#FFD9E6"],
      [0, 170, G],
      [32, 120, G],
    ])}
    ${[140, 206, 272, 338].map((x) => `<rect x="${x}" y="38" width="26" height="58" rx="13" fill="url(#metal)" ${O}/>`).join("")}
    <g transform="rotate(-42 370 380)">
      <path d="M300 358 L254 380 L300 402Z" fill="#FFE3C8"/><path d="M270 372 L254 380 L270 388Z" fill="#2B2A38"/>
      <rect x="298" y="358" width="140" height="44" rx="6" fill="url(#back)" ${O}/>
      <rect x="298" y="358" width="140" height="14" rx="6" fill="#fff" opacity="0.3"/>
      <rect x="436" y="358" width="22" height="44" fill="url(#metal)"/>
      <rect x="456" y="358" width="30" height="44" rx="12" fill="#FFD9E6"/>
    </g>`,

  uwulock: `<path d="M160 240 V176 a96 96 0 0 1 192 0 V240" fill="none" stroke="url(#metal)" stroke-width="48" stroke-linecap="round"/>
    <path d="M150 196 V176 a106 106 0 0 1 60 -95" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
    <rect x="80" y="214" width="352" height="224" rx="56" fill="url(#front)" ${O}/>
    <rect x="80" y="214" width="352" height="80" rx="40" fill="url(#shine)" opacity="0.45"/>
    <path d="M124 218 H388" stroke="#fff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round"/>
    <circle cx="256" cy="312" r="32" fill="url(#back)"/>
    <path d="M238 322 h36 l10 62 a8 8 0 0 1 -8 9 h-40 a8 8 0 0 1 -8 -9Z" fill="url(#back)"/>`,

  uwussh: `<rect x="44" y="80" width="424" height="348" rx="48" fill="url(#front)"/>
    <rect x="44" y="80" width="424" height="90" rx="45" fill="url(#shine)" opacity="0.4"/>
    ${[92, 126, 160].map((x) => `<circle cx="${x}" cy="120" r="11" fill="#fff" opacity="0.75"/>`).join("")}
    <rect x="76" y="152" width="360" height="244" rx="26" fill="url(#screen)" ${O}/>
    <path d="M124 216 L184 260 L124 304" fill="none" stroke="#6FE3A4" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="208" y="288" width="96" height="26" rx="13" fill="#FFFFFF"/>`,

  uwurdp: `<path d="M214 372 h84 l18 56 h-120Z" fill="url(#back)"/>
    <rect x="150" y="420" width="212" height="24" rx="12" fill="url(#back)"/>
    <rect x="40" y="68" width="432" height="316" rx="44" fill="url(#front)" ${O}/>
    <rect x="40" y="68" width="432" height="70" rx="35" fill="url(#shine)" opacity="0.35"/>
    <rect x="70" y="98" width="372" height="248" rx="24" fill="url(#paper)" ${O}/>
    <rect x="104" y="132" width="210" height="150" rx="16" fill="url(#paper2)"/>
    <path d="M104 148 a16 16 0 0 1 16 -16 h178 a16 16 0 0 1 16 16 v16 h-210Z" fill="${P}"/>
    <path d="M300 190 V318 L332 288 L356 338 L378 328 L354 280 L398 276Z" fill="#2B2A38" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`,

  uwumirror: `<rect x="196" y="70" width="280" height="200" rx="30" fill="url(#back)"/>
    <rect x="214" y="88" width="244" height="164" rx="16" fill="url(#paper2)" ${O}/>
    <rect x="244" y="112" width="96" height="66" rx="12" fill="${P}"/>
    <rect x="244" y="192" width="120" height="14" rx="7" fill="#fff"/>
    ${phone(40, 160, 160, 276, `<rect x="66" y="214" width="108" height="72" rx="12" fill="${P}"/><rect x="66" y="300" width="84" height="14" rx="7" fill="${G}"/>`)}
    <path d="M232 380 C300 380 330 350 336 300" fill="none" stroke="url(#back)" stroke-width="24" stroke-linecap="round"/>
    <path d="M308 312 L338 274 L366 314Z" fill="#E27FA4" stroke="#E27FA4" stroke-width="10" stroke-linejoin="round"/>`,

  uwukeygen: `<g transform="translate(256 256) scale(1.12) rotate(-38) translate(-256 -256)">
      <rect x="360" y="262" width="34" height="62" rx="10" fill="url(#back)"/>
      <rect x="414" y="262" width="34" height="84" rx="10" fill="url(#back)"/>
      <path d="M232 232 H448 a24 24 0 0 1 24 24 a24 24 0 0 1 -24 24 H232Z" fill="url(#front)"/>
      <path fill-rule="evenodd" fill="url(#front)" d="M40 256 a112 112 0 1 0 224 0 a112 112 0 1 0 -224 0Z M108 256 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0Z"/>
      <path d="M71 234 A84 84 0 0 1 167 173" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>
      <path d="M286 242 H440" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>
    </g>`,

  uwumouse: `<path d="M70 256 L118 214 M70 256 L118 298 M442 256 L394 214 M442 256 L394 298" stroke="url(#back)" stroke-width="22" stroke-linecap="round"/>
    <rect x="156" y="60" width="200" height="376" rx="100" fill="url(#front)" ${O}/>
    <path d="M256 66 V190 M162 190 H350" stroke="#B25478" stroke-opacity="0.35" stroke-width="7" stroke-linecap="round"/>
    <rect x="240" y="104" width="32" height="64" rx="16" fill="url(#paper)"/>
    <path d="M190 130 a90 90 0 0 1 44 -58" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>
    <rect x="168" y="200" width="60" height="200" rx="30" fill="url(#shine)" opacity="0.35"/>`,

  // Trash can with the lid tipped open on its left hinge and an app tile dropping in.
  uwusweep: `
    <g transform="rotate(14 318 164)"><rect x="266" y="112" width="104" height="104" rx="28" fill="url(#paper)" ${O}/>
      <rect x="292" y="138" width="52" height="52" rx="15" fill="${P}"/></g>
    <path d="M110 196 H402 L376 410 a38 38 0 0 1 -38 34 H174 a38 38 0 0 1 -38 -34Z" fill="url(#front)" ${O}/>
    <path d="M118 204 H394 L388 258 H124Z" fill="url(#shine)" opacity="0.4"/>
    ${[196, 256, 316].map((x, i) => `<path d="M${x} 250 L${x + (i - 1) * 8} 394" stroke="#B25478" stroke-opacity="0.32" stroke-width="18" stroke-linecap="round"/>`).join("")}
    <g transform="rotate(-24 94 178)">
      <rect x="196" y="122" width="96" height="40" rx="16" fill="url(#back)" ${O}/>
      <rect x="84" y="150" width="324" height="50" rx="25" fill="url(#back)" ${O}/>
      <path d="M112 162 H380" stroke="#fff" stroke-opacity="0.55" stroke-width="7" stroke-linecap="round"/>
    </g>`,

  // Globe: a name leads to its place in the net.
  uwudns: `<circle cx="256" cy="256" r="198" fill="url(#front)" ${O}/>
    <ellipse cx="256" cy="256" rx="88" ry="190" fill="none" stroke="#fff" stroke-opacity="0.9" stroke-width="18"/>
    <path d="M66 256 H446 M94 162 H418 M94 350 H418" fill="none" stroke="#fff" stroke-opacity="0.9" stroke-width="18" stroke-linecap="round"/>
    <ellipse cx="214" cy="122" rx="104" ry="44" fill="url(#shine)" opacity="0.5"/>`,
  // ID card on a clip: who you are, checked once for every app.
  uwuauth: `<rect x="216" y="44" width="80" height="104" rx="22" fill="url(#metal)" ${O}/>
    <rect x="44" y="124" width="424" height="300" rx="48" fill="url(#front)" ${O}/>
    <rect x="44" y="124" width="424" height="84" rx="42" fill="url(#shine)" opacity="0.45"/>
    <rect x="216" y="146" width="80" height="22" rx="11" fill="#B25478" opacity="0.6"/>
    <rect x="80" y="196" width="148" height="180" rx="26" fill="url(#paper)" ${O}/>
    <circle cx="154" cy="262" r="34" fill="url(#back)"/>
    <path d="M100 360 a54 54 0 0 1 108 0Z" fill="url(#back)"/>
    ${lines(258, 214, [
      [0, 168, P],
      [0, 120, "#FFFFFF"],
      [0, 84, "#FFFFFF"],
    ])}
    <circle cx="384" cy="356" r="56" fill="url(#gold)" ${O}/>
    <path d="M356 358 L376 378 L412 338" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`,
  // Status page: a window with uptime bars, one short pink outage, and a green check: all up.
  uwustatus: `<rect x="44" y="84" width="424" height="320" rx="46" fill="url(#front)" ${O}/>
    <rect x="44" y="84" width="424" height="70" rx="35" fill="url(#shine)" opacity="0.4"/>
    ${[92, 124, 156].map((x) => `<circle cx="${x}" cy="118" r="11" fill="#fff" opacity="0.75"/>`).join("")}
    <rect x="76" y="148" width="360" height="224" rx="26" fill="url(#paper)" ${O}/>
    ${[0, 1, 2, 3, 4, 5, 6, 7]
      .map(
        (i) =>
          `<rect x="${108 + i * 38}" y="${i === 5 ? 218 : 190}" width="24" height="${i === 5 ? 62 : 90}" rx="12" fill="${i === 5 ? P : "#6FE3A4"}"/>`,
      )
      .join("")}
    ${lines(108, 312, [[0, 150, G]])}
    <circle cx="396" cy="390" r="70" fill="url(#mint)" ${O}/>
    ${check("M362 392 L386 416 L430 366", 22)}`,
  // Smartwatch: the pulse from the wrist, a heart and a pulse line on the display.
  uwupulse: `<rect x="184" y="34" width="144" height="120" rx="30" fill="url(#back)"/>
    <rect x="184" y="358" width="144" height="120" rx="30" fill="url(#back)"/>
    <rect x="368" y="204" width="34" height="70" rx="14" fill="url(#metal)" ${O}/>
    <rect x="118" y="114" width="264" height="284" rx="80" fill="url(#front)" ${O}/>
    <rect x="118" y="114" width="264" height="70" rx="35" fill="url(#shine)" opacity="0.4"/>
    <rect x="146" y="142" width="208" height="228" rx="58" fill="url(#screen)" ${O}/>
    ${heart(256, 184, 1.35)}
    <path d="M176 306 H222 L238 274 L258 336 L276 290 L288 306 H326" fill="none" stroke="#FF9DC0" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`,
};

// One or two sparkles or a heart on the tile, arranged differently for every app.
const PROPS = {
  uwusuite: spark(440, 92, 1.1) + heart(80, 430, 0.7),
  uwuauth: spark(84, 94, 1.1) + heart(438, 96, 0.7),
  uwudns: spark(438, 92, 1.1) + heart(82, 428, 0.7),
  uwumail: spark(438, 92, 1.2) + spark(78, 102, 0.7) + heart(436, 418, 0.7),
  uwufiles: spark(84, 92, 1.1) + heart(434, 96, 0.7),
  uwudocs: spark(80, 96, 1.1) + heart(440, 92, 0.65),
  uwunotes: heart(80, 92, 0.7) + spark(440, 110, 1.0),
  uwulock: spark(436, 94, 1.2) + spark(80, 120, 0.75),
  uwussh: spark(80, 92, 1.0) + heart(436, 432, 0.7),
  uwurdp: spark(440, 88, 1.2) + heart(80, 432, 0.65),
  uwumirror: spark(80, 94, 1.2) + spark(440, 428, 0.75),
  uwukeygen: spark(436, 94, 1.1) + heart(84, 424, 0.7),
  uwumouse: spark(434, 94, 1.0) + spark(84, 424, 0.8),
  uwusweep: spark(82, 94, 1.1) + heart(438, 432, 0.7),
  uwustatus: spark(440, 88, 1.0) + heart(80, 440, 0.65),
  uwupulse: spark(84, 94, 1.1) + heart(436, 430, 0.65),
};

const wrap = (b) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${DEFS}</defs>${b}</svg>\n`;
// The styleguide shows copies.
const styleguide = join(dir, "../../styleguide/public/apps");
const write = (file, svg) => [out, styleguide].forEach((folder) => writeFileSync(join(folder, file), svg));
for (const [n, body] of Object.entries(APPS)) {
  // Taskbar: the sticker alone, shrunk so the die-cut edge stays inside the canvas.
  write(
    `${n}-taskbar-icon.svg`,
    wrap(`<g transform="translate(256 256) scale(0.9) translate(-256 -256)">${sticker(body)}</g>`),
  );
  write(
    `${n}-app-icon.svg`,
    wrap(
      `<rect width="512" height="512" rx="116" fill="url(#tile)"/><g transform="translate(256 262) scale(0.7) translate(-256 -256)">${sticker(body)}</g>${sticker(PROPS[n])}`,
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
let h = `<html><body style="margin:0;font-family:Segoe UI,sans-serif;background:#fff;width:${names.length * 110}px">
  <div style="display:grid;grid-template-columns:repeat(${names.length},1fr);gap:8px;padding:14px">${names
    .map(
      (n) =>
        `<div style="text-align:center;font-size:12px"><img width=100 src="${D}${n}-app-icon.svg"><div>${label(n)}</div></div>`,
    )
    .join("")}</div>`;
for (const bg of ["#202020", "#EEEEEE"]) h += bar(bg, 24) + bar(bg, 32) + bar(bg, 48);
writeFileSync(join(dir, "preview.html"), h + "</body></html>");
console.log("ok");
