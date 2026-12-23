import { describe, expect, it } from "vitest";
import { CURSORS, drawCursor, hotspot, isAnimated, TURN } from "../cursors/draw.mjs";
// @ts-expect-error plain JavaScript module without types
import { MAC_NAMES, macCape, WINDOWS_ORDER, windowsCursor, windowsFile, windowsInf } from "../cursors/build.mjs";

const alpha = (pixels: Uint8ClampedArray, size: number, x: number, y: number) => pixels[(y * size + x) * 4 + 3]!;

describe("pointers", () => {
  it("never touch the edge of their picture", () => {
    for (const name of Object.keys(CURSORS))
      for (let step = 0; step < (isAnimated(name) ? TURN : 1); step++) {
        const pixels = drawCursor(name, 32, step);
        for (let i = 0; i < 32; i++)
          for (const [x, y] of [
            [i, 0],
            [i, 31],
            [0, i],
            [31, i],
          ] as const)
            expect(alpha(pixels, 32, x, y), `${name} ${step} at ${x},${y}`).toBe(0);
      }
  });

  it("look the same after a turn of the hourglass", () => {
    const start = drawCursor("wait", 64, 0);
    const end = drawCursor("wait", 64, TURN);
    for (let i = 3; i < start.length; i += 4) expect(Math.abs(start[i]! - end[i]!)).toBeLessThan(4);
  });

  it("scale the spot they point at", () => {
    expect(hotspot("arrow", 32)).toEqual([3, 3]);
    expect(hotspot("arrow", 128)).toEqual([14, 14]);
  });

  it("fill every place of a Windows scheme", () => {
    expect([...WINDOWS_ORDER].sort()).toEqual(Object.keys(CURSORS).sort());
    const scheme = /^HKCU.*$/m.exec(windowsInf())![0];
    expect(scheme.match(/nyu-[\w-]+\.(cur|ani)/g)).toEqual(WINDOWS_ORDER.map(windowsFile));
  });

  it("stay below what Windows loads for one animated picture", () => {
    const ani: Buffer = windowsCursor("wait");
    expect(ani.readUInt32LE(4)).toBe(ani.length - 8);
    let pictures = 0;
    for (let at = ani.indexOf("icon"); at < ani.length; at += 8 + ani.readUInt32LE(at + 4)) {
      expect(ani.readUInt32LE(at + 4)).toBeLessThan(128 * 1024);
      pictures++;
    }
    expect(pictures).toBe(ani.readUInt32LE(ani.indexOf("anih") + 12));
  }, 30_000); // renders every cursor frame: ~10 s on a busy machine

  it("stay within the 24 pictures macOS allows", () => {
    const cape: string = macCape();
    const counts = [...cape.matchAll(/<key>FrameCount<\/key>\s*<integer>(\d+)/g)].map((match) => Number(match[1]));
    expect(counts).toHaveLength(Object.values(MAC_NAMES as Record<string, string[]>).flat().length);
    expect(Math.max(...counts)).toBe(24);
  }, 30_000); // renders every cursor frame: ~10 s on a busy machine
});
