// The Nyu pointers, drawn from a few strokes and shapes with round corners. Every pixel gets its
// distance to them, so the light rim is equally wide everywhere and any size comes out sharp.
// No Node imports: the styleguide draws its previews with the same code. Rules: docs/cursors.md.

/** Units of the drawing: a pointer at 100 % is 32 × 32. */
export const GRID = 32;
/** One turn of the hourglass: the sand runs, then it flips over. */
export const TURN = 72;
const FALL = 60;

const INK = [0x1b, 0x1a, 0x1f];
const RED = [0xd9, 0x2d, 0x44];
const RIM = [255, 255, 255];
const RIM_WIDTH = 1.4;
/** The colours of the sand. They run into each other in a circle. */
export const RAINBOW = ["#ff4d8d", "#ff9a3c", "#ffd93b", "#3ddc84", "#38b6ff", "#9b5cff"];
const RAINBOW_RGB = RAINBOW.map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)));

// Parts, in units from the spot the pointer points at: strokes with round ends (`half` their width),
// filled shapes whose corners are rounded outwards, and light gaps cut out of them.
const line = (x1, y1, x2, y2, half) => ({ kind: "line", points: [x1, y1, x2, y2], half });
const gap = (x1, y1, x2, y2, half) => ({ kind: "gap", points: [x1, y1, x2, y2], half });
const shape = (points, half) => ({ kind: "shape", points, half });

const D = Math.SQRT1_2;
/** An arrow both ways, `head` is the size of its tips and `turn` places it. */
function both(head, turn, reach = 9.2) {
  const stroke = (x1, y1, x2, y2) => line(...turn(x1, y1), ...turn(x2, y2), 1.1);
  return [
    stroke(-reach, 0, reach, 0),
    stroke(-reach, 0, head - reach, -head),
    stroke(-reach, 0, head - reach, head),
    stroke(reach, 0, reach - head, -head),
    stroke(reach, 0, reach - head, head),
  ];
}
function ring(x, y, radius, half) {
  const at = (i) => [x + Math.sin((i * Math.PI) / 16) * radius, y - Math.cos((i * Math.PI) / 16) * radius];
  return Array.from({ length: 32 }, (_, i) => line(...at(i), ...at(i + 1), half));
}
const ARROW = shape(
  [
    [0.8, 1.2],
    [0.8, 16.6],
    [4.9, 12.7],
    [11.2, 12],
  ],
  1.2,
);
const DOT = (x, y, half) => line(x, y, x, y, half);

/**
 * `spot`: where it points, in the 32 × 32 grid. `ink`: dark parts, `bright`: coloured parts,
 * `glass`: where the hourglass stands and how big it is.
 */
export const CURSORS = {
  arrow: { label: "Normal", spot: [3, 3], ink: [ARROW] },
  help: {
    label: "Hilfe",
    spot: [3, 3],
    ink: [ARROW],
    bright: [
      line(15.2, 9.8, 16, 8.2, 1.1),
      line(16, 8.2, 17.8, 7.4, 1.1),
      line(17.8, 7.4, 19.8, 8.1, 1.1),
      line(19.8, 8.1, 20.4, 9.8, 1.1),
      line(20.4, 9.8, 19.6, 11.3, 1.1),
      line(19.6, 11.3, 18, 12.6, 1.1),
      line(18, 12.6, 17.8, 14.2, 1.1),
      DOT(17.8, 17.1, 1.3),
    ],
  },
  busy: { label: "Arbeitet im Hintergrund", spot: [3, 3], ink: [ARROW], glass: { x: 17.2, y: 17.2, size: 5 / 8 } },
  wait: { label: "Warten", spot: [16, 16], ink: [], glass: { x: 0, y: 0, size: 1 } },
  cross: {
    label: "Genau auswählen",
    spot: [16, 16],
    ink: [
      line(-9, 0, -3.6, 0, 0.8),
      line(3.6, 0, 9, 0, 0.8),
      line(0, -9, 0, -3.6, 0.8),
      line(0, 3.6, 0, 9, 0.8),
      DOT(0, 0, 1),
    ],
  },
  text: {
    label: "Text",
    spot: [16, 16],
    ink: [
      line(0, -7.2, 0, 7.2, 0.8),
      line(0, -7.2, -3.2, -8.8, 0.8),
      line(0, -7.2, 3.2, -8.8, 0.8),
      line(0, 7.2, -3.2, 8.8, 0.8),
      line(0, 7.2, 3.2, 8.8, 0.8),
    ],
  },
  pen: {
    label: "Handschrift",
    spot: [3, 3],
    ink: [
      shape(
        [
          [0.6, 0.6],
          [2.2, 6.4],
          [14.4, 18.6],
          [18.6, 14.4],
          [6.4, 2.2],
        ],
        0.8,
      ),
      gap(6.6, 6.6, 13.6, 13.6, 0.6),
    ],
  },
  no: {
    label: "Nicht verfügbar",
    spot: [16, 16],
    ink: [],
    bright: [...ring(0, 0, 8, 1.4), line(-5.6, -5.6, 5.6, 5.6, 1.4)],
    red: true,
  },
  "size-ns": { label: "Höhe ändern", spot: [16, 16], ink: both(3.6, (along, across) => [across, along]) },
  "size-we": { label: "Breite ändern", spot: [16, 16], ink: both(3.6, (along, across) => [along, across]) },
  "size-nwse": {
    label: "Diagonal ändern",
    spot: [16, 16],
    ink: both(3.6, (along, across) => [(along - across) * D, (along + across) * D]),
  },
  "size-nesw": {
    label: "Diagonal ändern, andere Richtung",
    spot: [16, 16],
    ink: both(3.6, (along, across) => [(along + across) * D, (across - along) * D]),
  },
  move: {
    label: "Verschieben",
    spot: [16, 16],
    ink: [
      ...both(2.4, (along, across) => [along, across], 10.1),
      ...both(2.4, (along, across) => [across, along], 10.1),
    ],
  },
  up: {
    label: "Alternative Auswahl",
    spot: [16, 2],
    ink: [line(0, 1.4, 0, 17, 1.3), line(0, 1.4, -4.8, 6.2, 1.3), line(0, 1.4, 4.8, 6.2, 1.3)],
  },
  hand: {
    label: "Link",
    spot: [9, 3],
    ink: [
      line(0, 2, 0, 11, 2.1),
      line(4, 8.4, 4, 13, 2),
      line(7.8, 9.2, 7.8, 13, 1.9),
      line(11.3, 10.4, 11.3, 14, 1.7),
      line(-4.6, 11.2, -1.4, 15, 1.9),
      shape(
        [
          [0, 11],
          [10.8, 12],
          [10.8, 15],
          [8.6, 20],
          [2, 20],
          [-1.4, 15],
        ],
        2.1,
      ),
      gap(2, 8.8, 2, 12.2, 0.5),
      gap(5.9, 9.4, 5.9, 12.4, 0.5),
      gap(9.6, 10.2, 9.6, 12.6, 0.5),
    ],
  },
  pin: {
    label: "Ort",
    spot: [3, 3],
    ink: [ARROW],
    bright: [
      DOT(18.5, 13.5, 3.8),
      shape(
        [
          [15.6, 15.4],
          [21.4, 15.4],
          [18.5, 21],
        ],
        0.8,
      ),
      gap(18.5, 13.5, 18.5, 13.5, 1.2),
    ],
  },
  person: {
    label: "Person",
    spot: [3, 3],
    ink: [ARROW],
    bright: [
      DOT(18.5, 11.6, 2.4),
      shape(
        [
          [15, 20.4],
          [15.4, 18],
          [17, 17],
          [20, 17],
          [21.6, 18],
          [22, 20.4],
        ],
        1,
      ),
    ],
  },
};
export const isAnimated = (name) => Boolean(CURSORS[name].glass);

// ---- Distances, negative inside ----

function toLine(x, y, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = dx * dx + dy * dy;
  const along = length ? Math.min(1, Math.max(0, ((x - x1) * dx + (y - y1) * dy) / length)) : 0;
  return Math.hypot(x - x1 - dx * along, y - y1 - dy * along);
}
function toShape(x, y, points) {
  let nearest = Infinity;
  let inside = false;
  points.forEach(([x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length];
    nearest = Math.min(nearest, toLine(x, y, x1, y1, x2, y2));
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) inside = !inside;
  });
  return inside ? -nearest : nearest;
}
function toParts(x, y, parts) {
  let form = Infinity;
  let cut = Infinity;
  for (const { kind, points, half } of parts) {
    if (kind === "shape") form = Math.min(form, toShape(x, y, points) - half);
    else if (kind === "line") form = Math.min(form, toLine(x, y, ...points) - half);
    else cut = Math.min(cut, toLine(x, y, ...points) - half);
  }
  return Math.max(form, -cut);
}
const UPPER = [
  [-4.3, -9.6],
  [4.3, -9.6],
  [4.3, -6.2],
  [0.5, 0],
  [-0.5, 0],
  [-4.3, -6.2],
];
const LOWER = UPPER.map(([x, y]) => [x, -y]);
/** Distances to the hourglass's outline, its sand and its whole silhouette. */
function hourglass(x, y, step) {
  const angle = (Math.max(0, step - FALL) / (TURN - FALL)) * Math.PI;
  [x, y] = [x * Math.cos(angle) + y * Math.sin(angle), y * Math.cos(angle) - x * Math.sin(angle)];
  const caps = Math.min(toLine(x, y, -5.4, -10, 5.4, -10), toLine(x, y, -5.4, 10, 5.4, 10)) - 0.9;
  const glass = Math.min(toShape(x, y, UPPER), toShape(x, y, LOWER));
  // The sand sinks above while a heap grows below.
  const gone = Math.min(step, FALL) / FALL;
  const upper = Math.max(-7.4 + 7.4 * gone - y, y);
  const lower = Math.max(9.6 - 7.4 * gone + Math.abs(x) / 3 - y, -y);
  const stream = step > 0 && step < FALL ? toLine(x, y, 0, 0, 0, 9) - 0.5 : Infinity;
  return {
    ink: Math.min(caps, Math.abs(glass) - 0.6),
    sand: Math.max(glass, Math.min(upper, lower, stream)),
    whole: Math.min(caps, glass - 0.6),
  };
}
function rainbow(place) {
  const at = ((place % 6) + 6) % 6;
  const from = RAINBOW_RGB[Math.floor(at)];
  const to = RAINBOW_RGB[(Math.floor(at) + 1) % 6];
  return from.map((channel, i) => channel + (to[i] - channel) * (at % 1));
}

/** Where a pointer points at in an image of `size` pixels. */
export const hotspot = (name, size) => CURSORS[name].spot.map((at) => Math.floor(((at + 0.5) * size) / GRID));

/**
 * One picture: `size` × `size` pixels RGBA (not premultiplied), top row first. `step` runs from 0
 * to TURN and only matters for the animated ones.
 */
export function drawCursor(name, size, step = 0) {
  const { spot, ink, bright = [], glass, red } = CURSORS[name];
  const scale = size / GRID;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const cover = (distance) => Math.min(1, Math.max(0, 0.5 - distance * scale));
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = (column + 0.5) / scale - spot[0] - 0.5;
      const y = (row + 0.5) / scale - spot[1] - 0.5;
      let dark = toParts(x, y, ink);
      let colored = toParts(x, y, bright);
      let whole = Math.min(dark, colored);
      if (glass) {
        const found = hourglass((x - glass.x) / glass.size, (y - glass.y) / glass.size, step);
        dark = Math.min(dark, found.ink * glass.size);
        colored = found.sand * glass.size;
        whole = Math.min(whole, found.whole * glass.size);
      }
      const color = red ? RED : rainbow((x + 2 * y) / 8 + (step * 6) / TURN);
      // Rim, colour and ink lie on top of each other.
      let mixed = RIM;
      let alpha = cover(whole - RIM_WIDTH);
      for (const [paint, amount] of [
        [color, cover(colored)],
        [INK, cover(dark)],
      ]) {
        if (amount === 0) continue;
        const total = amount + alpha * (1 - amount);
        const under = mixed;
        const share = amount / total;
        mixed = under.map((channel, i) => channel + (paint[i] - channel) * share);
        alpha = total;
      }
      pixels.set([...mixed, alpha * 255], (row * size + column) * 4);
    }
  }
  return pixels;
}
