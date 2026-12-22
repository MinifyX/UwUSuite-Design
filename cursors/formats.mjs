// File formats for pointers: Windows .cur and .ani, and Mousecape's .cape for macOS.

import { deflateSync, crc32 } from "node:zlib";

/** A picture inside a .cur: a bitmap with 32 bits, bottom row first, then a 1-bit mask. */
function bitmap({ size, pixels }) {
  const maskRow = Math.ceil(size / 32) * 4;
  const out = Buffer.alloc(40 + size * size * 4 + maskRow * size);
  out.writeUInt32LE(40, 0);
  out.writeInt32LE(size, 4);
  out.writeInt32LE(size * 2, 8); // picture and mask
  out.writeUInt16LE(1, 12);
  out.writeUInt16LE(32, 14);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixels.subarray((y * size + x) * 4);
      out.set([b, g, r, a], 40 + ((size - 1 - y) * size + x) * 4);
      if (a === 0) out[40 + size * size * 4 + (size - 1 - y) * maskRow + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  return out;
}

/** `images`: { size, spot, pixels }, one per size. */
export function writeCur(images) {
  const data = images.map(bitmap);
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(2, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, spot }, i) => {
    const at = 6 + i * 16;
    header[at] = header[at + 1] = size % 256;
    header.writeUInt16LE(spot[0], at + 4);
    header.writeUInt16LE(spot[1], at + 6);
    header.writeUInt32LE(data[i].length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data[i].length;
  });
  return Buffer.concat([header, ...data]);
}

function chunk(id, ...parts) {
  const body = Buffer.concat(parts);
  const head = Buffer.alloc(8);
  head.write(id, "latin1");
  head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body, Buffer.alloc(body.length % 2)]);
}
const numbers = (list) => {
  const out = Buffer.alloc(list.length * 4);
  list.forEach((value, i) => out.writeUInt32LE(value, i * 4));
  return out;
};
/** `frames`: finished .cur files, `rates`: how long each one stays, in 1/60 s. */
export function writeAni(frames, rates) {
  const ICONS = 1; // the frames are .cur files
  return chunk(
    "RIFF",
    Buffer.from("ACON"),
    chunk("anih", numbers([36, frames.length, frames.length, 0, 0, 0, 0, rates[0], ICONS])),
    chunk("rate", numbers(rates)),
    chunk("LIST", Buffer.from("fram"), ...frames.map((frame) => chunk("icon", frame))),
  );
}

export function writePng(width, height, pixels) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++)
    raw.set(pixels.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6], 8); // 8 bits, RGBA
  const part = (id, data) => {
    const body = Buffer.concat([Buffer.from(id), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    out.set(body, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  return Buffer.concat([
    Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
    part("IHDR", header),
    part("IDAT", deflateSync(raw, { level: 9 })),
    part("IEND", Buffer.alloc(0)),
  ]);
}

class Real extends Number {}
/** A property list from plain objects, buffers become data. */
function plist(value) {
  if (Buffer.isBuffer(value)) return `<data>${value.toString("base64")}</data>`;
  if (value instanceof Real) return `<real>${value}</real>`;
  if (Array.isArray(value)) return `<array>${value.map(plist).join("\n")}</array>`;
  if (typeof value === "boolean") return `<${value}/>`;
  if (typeof value === "number") return `<integer>${value}</integer>`;
  if (typeof value === "string") return `<string>${value}</string>`;
  const entries = Object.entries(value).map(([key, entry]) => `<key>${key}</key>\n${plist(entry)}`);
  return `<dict>\n${entries.join("\n")}\n</dict>`;
}
/**
 * Mousecape's format 2.0. `cursors`: { [identifier]: { frames, seconds, spot, points, sheets } },
 * `sheets` are PNGs with all frames below each other, one per scale. At most 24 frames.
 */
export function writeCape({ name, identifier, version, author, cursors }) {
  const entries = Object.entries(cursors).map(([id, { frames, seconds, spot, points, sheets }]) => [
    id,
    {
      FrameCount: frames,
      FrameDuration: new Real(seconds),
      HotSpotX: new Real(spot[0]),
      HotSpotY: new Real(spot[1]),
      PointsWide: new Real(points),
      PointsHigh: new Real(points),
      Representations: sheets,
    },
  ]);
  const cape = {
    Author: author,
    CapeName: name,
    CapeVersion: new Real(version),
    Cloud: false,
    Cursors: Object.fromEntries(entries),
    HiDPI: true,
    Identifier: identifier,
    MinimumVersion: new Real(2),
    Version: new Real(2),
  };
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
${plist(cape)}
</plist>
`;
}
