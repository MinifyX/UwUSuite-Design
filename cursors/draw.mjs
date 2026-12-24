// The Nyu pointers, drawn from a few strokes and shapes with round corners. Every pixel gets its
// distance to them, so the light rim is equally wide everywhere and any size comes out sharp.
// No Node imports: the styleguide draws its previews with the same code. Rules: docs/cursors.md.

/** Units of the drawing: a pointer at 100 % is 32 × 32. */
export const GRID = 32;
/** Pictures of one round of the logo while waiting, 20 a second. */
export const TURN = 25;

const INK = [0x1b, 0x1a, 0x1f];
const RED = [0xd9, 0x2d, 0x44];
const RIM = [255, 255, 255];
const RIM_WIDTH = 1.1;
/** The colours of the logo. They run into each other in a circle. */
export const RAINBOW = ["#ff4d8d", "#ff9a3c", "#ffd93b", "#3ddc84", "#38b6ff", "#9b5cff"];
const RAINBOW_RGB = RAINBOW.map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)));

// Parts, in units from the spot the pointer points at: strokes and arcs with round ends (`half` their
// width, angles in degrees clockwise from the top), filled shapes whose corners are rounded outwards,
// and light gaps cut out of them.
const line = (x1, y1, x2, y2, half) => ({ kind: "line", points: [x1, y1, x2, y2], half });
const arc = (x, y, radius, half, from, long) => ({ kind: "arc", points: [x, y, radius, from, long], half });
const gap = (x1, y1, x2, y2, half) => ({ kind: "gap", points: [x1, y1, x2, y2], half });
const shape = (points, half) => ({ kind: "shape", points, half });

const D = Math.SQRT1_2;
/** An arrow both ways, `head` is the size of its tips and `turn` places it. */
function both(head, turn, reach = 8.8) {
  const stroke = (x1, y1, x2, y2) => line(...turn(x1, y1), ...turn(x2, y2), 0.7);
  return [
    stroke(-reach, 0, reach, 0),
    stroke(-reach, 0, head - reach, -head),
    stroke(-reach, 0, head - reach, head),
    stroke(reach, 0, reach - head, -head),
    stroke(reach, 0, reach - head, head),
  ];
}
const ARROW = shape(
  [
    [0.7, 1],
    [0.7, 17.1],
    [4.3, 13.5],
    [10.1, 13.3],
  ],
  0.7,
);
const DOT = (x, y, half) => line(x, y, x, y, half);

/**
 * `spot`: where it points, in the 32 × 32 grid. `ink`: dark parts, `bright`: coloured parts,
 * `spinner`: the turning logo, its middle, radius, half its stroke and the radius of its dot.
 */
export const CURSORS = {
  arrow: { label: "Normal", spot: [3, 3], ink: [ARROW] },
  help: {
    label: "Hilfe",
    spot: [3, 3],
    ink: [ARROW],
    bright: [arc(15.5, 9.8, 2.2, 0.8, 275, 235), arc(17.7, 13.6, 2.2, 0.8, 270, 60), DOT(15.5, 16.3, 1)],
  },
  busy: {
    label: "Arbeitet im Hintergrund",
    spot: [3, 3],
    ink: [ARROW],
    spinner: { x: 15.6, y: 15.6, radius: 4.8, half: 1.1, dot: 1.3 },
  },
  wait: {
    label: "Warten",
    spot: [16, 16],
    ink: [],
    spinner: { x: 0, y: 0, radius: 8, half: 1.5, dot: 1.9 },
  },
  cross: {
    label: "Genau auswählen",
    spot: [16, 16],
    ink: [
      line(-8.4, 0, -3, 0, 0.5),
      line(3, 0, 8.4, 0, 0.5),
      line(0, -8.4, 0, -3, 0.5),
      line(0, 3, 0, 8.4, 0.5),
      DOT(0, 0, 0.7),
    ],
  },
  text: {
    label: "Text",
    spot: [16, 16],
    ink: [
      line(0, -6.8, 0, 6.8, 0.5),
      line(0, -6.8, -2.4, -8.2, 0.5),
      line(0, -6.8, 2.4, -8.2, 0.5),
      line(0, 6.8, -2.4, 8.2, 0.5),
      line(0, 6.8, 2.4, 8.2, 0.5),
    ],
  },
  pen: {
    label: "Handschrift",
    spot: [3, 3],
    ink: [
      shape(
        [
          [0.6, 0.6],
          [2, 5.9],
          [13.6, 17.5],
          [17.5, 13.6],
          [5.9, 2],
        ],
        0.7,
      ),
      gap(6, 6, 12.6, 12.6, 0.45),
    ],
  },
  no: {
    label: "Nicht verfügbar",
    spot: [16, 16],
    ink: [],
    bright: [arc(0, 0, 7.4, 1, 0, 360), line(-5.2, -5.2, 5.2, 5.2, 1)],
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
    ink: [...both(2, (along, across) => [along * 1.1, across]), ...both(2, (along, across) => [across, along * 1.1])],
  },
  up: {
    label: "Alternative Auswahl",
    spot: [16, 2],
    ink: [line(0, 1, 0, 16, 0.7), line(0, 1, -3.6, 4.6, 0.7), line(0, 1, 3.6, 4.6, 0.7)],
  },
  hand: {
    label: "Link",
    spot: [9, 3],
    ink: [
      line(0, 1.6, 0, 11, 1.5),
      line(3.2, 8, 3.2, 13, 1.5),
      line(6.4, 8.7, 6.4, 13, 1.5),
      line(9.5, 9.8, 9.5, 14, 1.4),
      line(-4, 10.4, -1.2, 14.2, 1.4),
      shape(
        [
          [0, 11],
          [9.4, 11.5],
          [9.4, 14.6],
          [7.6, 18.6],
          [2, 18.6],
          [-1.2, 14.2],
        ],
        1.5,
      ),
      gap(1.6, 8.2, 1.6, 11.6, 0.4),
      gap(4.8, 8.7, 4.8, 11.8, 0.4),
      gap(8, 9.5, 8, 12, 0.4),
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
export const isAnimated = (name) => Boolean(CURSORS[name].spinner);

// ---- Distances, negative inside ----

function toLine(x, y, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = dx * dx + dy * dy;
  const along = length ? Math.min(1, Math.max(0, ((x - x1) * dx + (y - y1) * dy) / length)) : 0;
  return Math.hypot(x - x1 - dx * along, y - y1 - dy * along);
}
/** Clockwise from the top, in degrees. */
const angleOf = (x, y) => ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
const around = (angle, radius) => [
  Math.sin((angle * Math.PI) / 180) * radius,
  -Math.cos((angle * Math.PI) / 180) * radius,
];
function toArc(x, y, middleX, middleY, radius, from, long) {
  [x, y] = [x - middleX, y - middleY];
  if ((angleOf(x, y) - from + 360) % 360 <= long) return Math.abs(Math.hypot(x, y) - radius);
  const end = (angle) => {
    const [endX, endY] = around(angle, radius);
    return Math.hypot(x - endX, y - endY);
  };
  return Math.min(end(from), end(from + long));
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
    else if (kind === "arc") form = Math.min(form, toArc(x, y, ...points) - half);
    else cut = Math.min(cut, toLine(x, y, ...points) - half);
  }
  return Math.max(form, -cut);
}
/** The resting logo: the ink arc leaves the top right open, the coloured one fills it. In degrees. */
const INK_ARC = [94, 262];
const REST = { from: 30, long: 30 };
const ease = (time) => {
  const at = Math.min(1, Math.max(0, time));
  return at < 0.5 ? 4 * at ** 3 : 1 - 4 * (1 - at) ** 3;
};
/**
 * The logo while waiting, `turn` runs from 0 to 1: the front end of the coloured arc goes round in the
 * first three fifths, the back end follows in the last three. Distances to both arcs and the colour there.
 */
function logo(x, y, { radius, half, dot }, turn) {
  const front = ease((turn * 5) / 3) * 360;
  const back = ease(((turn - 0.4) * 5) / 3) * 360;
  const from = REST.from + back;
  const long = Math.min(360, REST.long + front - back);
  // Five colours lie on the short arc. All six close the full ring without an edge.
  const colors = 5 + (long - REST.long) / (360 - REST.long);
  const along = (((angleOf(x, y) - from) % 360) + 360) % 360;
  // Past the arc's end its cap keeps the colour of that end.
  const place = along <= long ? along / long : along - long < 360 - along ? 1 : 0;
  const middle = Math.hypot(x, y);
  return {
    ink: Math.min(toArc(x, y, 0, 0, radius, ...INK_ARC) - half, middle - dot),
    colored: toArc(x, y, 0, 0, radius, from % 360, long) - half,
    // White inside, or only outlines would be left on dark ground.
    plate: middle - radius,
    color: rainbow(place * colors),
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
  const { spot, ink, bright = [], spinner, red } = CURSORS[name];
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
      let color = red ? RED : rainbow((x + 2 * y) / 8);
      if (spinner) {
        const found = logo(x - spinner.x, y - spinner.y, spinner, step / TURN);
        dark = Math.min(dark, found.ink);
        colored = found.colored;
        color = found.color;
        whole = Math.min(whole, dark, colored, found.plate);
      }
      let inked = cover(dark);
      let tinted = cover(colored);
      if (spinner) {
        // Ink only shows what the coloured arc leaves free, or it would shine through at the smooth edges.
        inked = Math.max(0, inked - tinted);
        tinted = inked < 1 ? Math.min(1, tinted / (1 - inked)) : 0;
      }
      // Rim, colour and ink lie on top of each other.
      let mixed = RIM;
      let alpha = cover(whole - RIM_WIDTH);
      for (const [paint, amount] of [
        [color, tinted],
        [INK, inked],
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
