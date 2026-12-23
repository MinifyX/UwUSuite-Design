import { clsx } from "clsx";
import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

/**
 * Nyu, the chibi catgirl (2.0, docs/nyu.md). The painted poses live in the private
 * `@minifyx/nyu`; this package only knows their names and draws whatever the app registers:
 *
 *   import { UWU_POSEN } from "@minifyx/nyu/uwu";
 *   setNyuPoses(UWU_POSEN, { app: "brief" });
 *
 * or, where the build can't reach the private package (a public server image), at run time from
 * a folder the private build fills: `loadNyuPoses("/nyu/", { app: "brief" })`.
 *
 * The images are not part of this package; the styleguide has its own copies (docs/nyu.md).
 */

/** Every pose in the Nyu repo's assets/: thirteen moods, fourteen with an app's prop and seven for events. */
export const NYU_POSES = [
  "froh",
  "jubelt",
  "glitzer",
  "zwinkert",
  "winkt",
  "zeigt",
  "guckt",
  "lupe",
  "wartet",
  "muede",
  "schlaeft",
  "traurig",
  "erschrocken",
  "box",
  "brief",
  "spiegel",
  "notiz",
  "schloss",
  "terminal",
  "monitor",
  "ausweis",
  "lampe",
  "ordner",
  "herz",
  "laser",
  "briefkasten",
  "tresor",
  // Event poses for cameos, e.g. UwUMail.
  "weihnacht",
  "party",
  "nacht",
  "verschickt",
  "papierkorb",
  "freund",
  "kamera",
] as const;
export type NyuPose = (typeof NYU_POSES)[number];

/** The pose with each app's prop, for welcome, onboarding and the about dialog. */
export const NYU_APP_POSES = {
  UwUSuite: "box",
  UwUMail: "brief",
  UwUMirror: "spiegel",
  UwUNotes: "notiz",
  UwULock: "schloss",
  UwUSSH: "terminal",
  UwURDP: "monitor",
  UwUAuth: "ausweis",
  UwUStatus: "lampe",
  UwUFiles: "ordner",
  UwUDocs: "ordner",
  UwUPulse: "herz",
  UwUKeygen: "laser",
  "UwUMail-Server": "briefkasten",
  "UwULock-Server": "tresor",
} as const satisfies Record<string, NyuPose>;

/**
 * The scenes the apps use, merged from their own copies. `"app"` is the app's prop pose; `null`
 * means no Nyu at all: a real error (loading failed, security, data loss) stays plain text.
 */
export const NYU_SCENES = {
  welcome: "app",
  about: "app",
  goodbye: "winkt",
  done: "jubelt",
  happy: "froh",
  sparkle: "glitzer",
  uwu: "zwinkert",
  pick: "zeigt",
  files: "zeigt",
  addons: "zeigt",
  puzzled: "guckt",
  noPreview: "guckt",
  search: "lupe",
  noResults: "lupe",
  connecting: "wartet",
  waiting: "wartet",
  startup: "wartet",
  sleepy: "muede",
  emptyFolder: "muede",
  empty: "schlaeft",
  inbox: "schlaeft",
  sad: "traurig",
  offline: "traurig",
  conflict: "erschrocken",
  keys: "app",
  vault: "app",
  pair: "app",
  invite: "app",
  family: "app",
  letter: "app",
  noAccount: "app",
  design: "glitzer",
  assist: "zeigt",
  loadError: null,
} as const satisfies Record<string, NyuPose | "app" | null>;
export type NyuSceneName = keyof typeof NYU_SCENES;

export interface NyuPoseSource {
  src: string;
  /** The same pose at twice the size, for sharp screens. */
  src2x?: string;
  /** Size of `src` in px, so the layout doesn't jump while it loads. */
  width?: number;
  height?: number;
}

/**
 * What a pose without a picture shows: `outline`, a labelled dashed box (the default: a missing
 * setNyuPoses() is easy to spot), or `none`, nothing at all (a build without the private poses,
 * such as a server built from its public source).
 */
export type NyuMissing = "outline" | "none";

export interface NyuPoseOptions {
  /** This app's prop pose, used by the scenes marked "app" (see NYU_APP_POSES). */
  app?: NyuPose;
  missing?: NyuMissing;
}

interface NyuState {
  poses: Partial<Record<NyuPose, NyuPoseSource>>;
  app: NyuPose;
  missing: NyuMissing;
}
let state: NyuState = { poses: {}, app: "box", missing: "outline" };
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => void listeners.delete(fn));
const snapshot = () => state;
function update(next: Partial<NyuState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn());
}

const known = (name: string): name is NyuPose => (NYU_POSES as readonly string[]).includes(name);

/**
 * Registers the poses (once at start; later calls update every Nyu on screen). Unknown names are
 * ignored.
 */
export function setNyuPoses(map: Partial<Record<string, NyuPoseSource>>, { app, missing }: NyuPoseOptions = {}) {
  update({
    poses: Object.fromEntries(Object.entries(map).filter(([name]) => known(name))) as NyuState["poses"],
    ...(app && { app }),
    ...(missing && { missing }),
  });
}

/**
 * Loads the poses at run time from a folder that the private build fills with the Nyu repo's
 * `assets/` (its `uwu.json` lists the poses and their sizes). Until it has loaded, and for good if
 * the folder is missing or empty, poses without a picture show nothing (`missing: "none"`), so a
 * public build never shows outlines or broken images. Resolves to whether poses were found.
 */
export async function loadNyuPoses(base: string, { app }: { app?: NyuPose } = {}): Promise<boolean> {
  const root = base.endsWith("/") ? base : `${base}/`;
  update({ missing: "none", ...(app && { app }) });
  try {
    const res = await fetch(`${root}uwu.json`);
    if (!res.ok) return false;
    const list = (await res.json()) as Record<string, { width?: number; height?: number }>;
    const map: Record<string, NyuPoseSource> = {};
    for (const [name, size] of Object.entries(list ?? {}))
      if (known(name)) map[name] = { src: `${root}${name}.webp`, src2x: `${root}${name}@2x.webp`, ...size };
    setNyuPoses(map);
    return Object.keys(map).length > 0;
  } catch {
    return false;
  }
}

/** The pose a scene shows in this app, or null for none. */
export function scenePose(name: NyuSceneName): NyuPose | null {
  const pose = NYU_SCENES[name];
  return pose === "app" ? state.app : pose;
}

function useNyuState() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export interface NyuProps {
  pose: NyuPose;
  /**
   * Height in px or any CSS length; the width follows the pose. Leave out to size her from CSS
   * (EmptyState's art box, an app's own width rule): then no inline size is set.
   */
  size?: number | string;
  /** Leave empty (the default) when the text next to her says it; else what she does. */
  alt?: string;
  /** `bob` floats gently (waiting), `hop` jumps once (an event). Both stop under reduced motion. */
  motion?: "none" | "bob" | "hop";
  className?: string;
  style?: CSSProperties;
}

/**
 * Nyu in one pose, with her white sticker edge, the same on light and dark. Until the app has
 * registered the poses she is a labelled placeholder, so a missing setNyuPoses() is visible.
 */
export function Nyu({ pose, size, alt = "", motion = "none", className, style }: NyuProps) {
  const { poses, missing } = useNyuState();
  const [failed, setFailed] = useState<string | null>(null);
  const source = poses[pose];
  const classes = clsx("nyu", motion !== "none" && `nyu-${motion}`, className);
  // A picture that doesn't load counts as missing, so a broken image never shows.
  if (!source || failed === source.src) {
    if (missing === "none") return null;
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        data-nyu-missing={pose}
        className={clsx(classes, "nyu-missing")}
        style={{ ...style, height: size ?? 96, aspectRatio: "3 / 4" }}
      >
        {pose}
      </span>
    );
  }
  return (
    <img
      src={source.src}
      srcSet={source.src2x ? `${source.src} 1x, ${source.src2x} 2x` : undefined}
      width={source.width}
      height={source.height}
      alt={alt}
      draggable={false}
      decoding="async"
      onError={() => setFailed(source.src)}
      className={classes}
      style={size === undefined ? style : { ...style, height: size, width: "auto" }}
    />
  );
}

export interface NyuSceneProps extends Omit<NyuProps, "pose"> {
  name: NyuSceneName;
}

/** A scene by name (`empty`, `offline`, `welcome` …). Renders nothing for real errors. */
export function NyuScene({ name, ...props }: NyuSceneProps) {
  useNyuState(); // re-render when the app pose changes
  const pose = scenePose(name);
  return pose ? <Nyu pose={pose} {...props} /> : null;
}

export interface NyuBusyProps {
  /** What is happening, read out politely: „Verbinde …“. */
  label: ReactNode;
  size?: number | string;
  className?: string;
}

/**
 * Nyu waiting, with a line of text: for longer waits (connecting, starting up). Show it through
 * useDelayedVisible, never for errors, and use a plain spinner inside buttons.
 */
export function NyuBusy({ label, size = 120, className }: NyuBusyProps) {
  return (
    <div role="status" className={clsx("flex flex-col items-center gap-3 text-center", className)}>
      <Nyu pose="wartet" size={size} motion="bob" />
      <p className="text-meta text-muted">{label}</p>
    </div>
  );
}
