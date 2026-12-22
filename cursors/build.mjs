// Builds the Nyu pointers for Windows and macOS into dist-cursors/:
//
//   pnpm build:cursors
//
// The release workflow packs both folders as nyu-cursors-windows.zip and nyu-cursors-macos.zip.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { drawCursor, GRID, hotspot, isAnimated, TURN } from "./draw.mjs";
import { writeAni, writeCape, writeCur, writePng } from "./formats.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../dist-cursors");

/** The order in which Windows lists the pointers of a scheme. */
export const WINDOWS_ORDER =
  "arrow help busy wait cross text pen no size-ns size-we size-nwse size-nesw move up hand pin person".split(" ");
/** Windows picks by display scale and the pointer size set in the settings. */
const SIZES = [32, 48, 64, 96, 128];
/** Windows refuses an animated pointer whose single picture is larger than 128 KB, so 96 is left out. */
const ANIMATED_SIZES = [32, 48, 64, 128];
export const windowsFile = (name) => `nyu-${name}.${isAnimated(name) ? "ani" : "cur"}`;

const cur = (name, step) =>
  writeCur(
    (isAnimated(name) ? ANIMATED_SIZES : SIZES).map((size) => ({
      size,
      spot: hotspot(name, size),
      pixels: drawCursor(name, size, step),
    })),
  );
/** The sand runs at 10 pictures a second, the flip at 20. */
const WINDOWS_STEPS = Array.from({ length: TURN }, (_, step) => step).filter((step) => step >= 60 || step % 2 === 0);
export const windowsCursor = (name) =>
  isAnimated(name)
    ? writeAni(
        WINDOWS_STEPS.map((step) => cur(name, step)),
        WINDOWS_STEPS.map((step) => (step >= 60 ? 3 : 6)),
      )
    : cur(name);

export function windowsInf() {
  const files = WINDOWS_ORDER.map(windowsFile);
  return `; Nyu pointers for Windows 10 and 11. Right-click this file and choose "Install".
[Version]
Signature="$Windows NT$"

[DefaultInstall]
CopyFiles=Files
AddReg=Scheme

[DestinationDirs]
Files=10,"%Folder%"

[SourceDisksNames]
1="%Name%"

[SourceDisksFiles]
${files.map((file) => `${file}=1`).join("\n")}

[Files]
${files.join("\n")}

[Scheme]
HKCU,"Control Panel\\Cursors\\Schemes","%Name%",0x00020000,"${files.map((file) => `%10%\\%Folder%\\${file}`).join(",")}"

[Strings]
Name="Nyu"
Folder="Cursors\\Nyu"
`.replaceAll("\n", "\r\n");
}

/** What the pointers are called on macOS (Mousecape's list). */
export const MAC_NAMES = {
  arrow: ["coregraphics.Arrow", "coregraphics.ArrowCtx", "cursor.24"],
  text: ["coregraphics.IBeam", "coregraphics.IBeamXOR"],
  wait: ["coregraphics.Wait"],
  busy: ["cursor.4"],
  no: ["cursor.3"],
  cross: ["cursor.7", "cursor.8"],
  hand: ["cursor.13", "cursor.2"],
  move: ["coregraphics.Move", "cursor.39"],
  help: ["cursor.40"],
  "size-we": ["cursor.17", "cursor.18", "cursor.19", "cursor.27", "cursor.28", "cursor.38"],
  "size-ns": ["cursor.21", "cursor.22", "cursor.23", "cursor.31", "cursor.32", "cursor.36"],
  "size-nesw": ["cursor.29", "cursor.30", "cursor.37"],
  "size-nwse": ["cursor.33", "cursor.34", "cursor.35"],
};
/** macOS allows 24 pictures: 16 for the sand, 8 for the flip. */
const MAC_STEPS = Array.from({ length: 24 }, (_, i) => (i < 16 ? (i * 60) / 16 : 60 + ((i - 16) * 12) / 8));
const MAC_SCALES = [1, 2, 5];

export function macCape() {
  const cursors = {};
  for (const [name, identifiers] of Object.entries(MAC_NAMES)) {
    const steps = isAnimated(name) ? MAC_STEPS : [0];
    const sheets = MAC_SCALES.map((scale) => {
      const size = GRID * scale;
      return writePng(
        size,
        size * steps.length,
        Buffer.concat(steps.map((step) => Buffer.from(drawCursor(name, size, step)))),
      );
    });
    const look = { frames: steps.length, seconds: 0.12, spot: hotspot(name, GRID), points: GRID, sheets };
    for (const identifier of identifiers) cursors[`com.apple.${identifier}`] = look;
  }
  return writeCape({ name: "Nyu", identifier: "de.minifyx.nyu.cursors", version: 1, author: "MinifyX", cursors });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  rmSync(out, { recursive: true, force: true });
  for (const system of ["windows", "macos"]) {
    mkdirSync(join(out, system), { recursive: true });
    cpSync(join(here, `LIESMICH-${system}.txt`), join(out, system, "LIESMICH.txt"));
  }
  for (const name of WINDOWS_ORDER) writeFileSync(join(out, "windows", windowsFile(name)), windowsCursor(name));
  writeFileSync(join(out, "windows", "install.inf"), windowsInf());
  writeFileSync(join(out, "macos", "nyu.cape"), macCape());
  console.log(`built ${WINDOWS_ORDER.length} pointers into dist-cursors/`);
}
