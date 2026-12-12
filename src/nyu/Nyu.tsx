import { clsx } from "clsx";
import type { CSSProperties, ReactNode } from "react";

/**
 * Nyu, the chibi catgirl (2.0, docs/nyu.md). The painted poses are private and live in
 * `@minifyx/nyu`; this package only knows their names and draws whatever the app registers:
 *
 *   import { UWU_POSEN } from "@minifyx/nyu/uwu";
 *   setNyuPoses(UWU_POSEN, { app: "brief" });
 *
 * Never put the images themselves into this (public) package.
 */

/** Every pose in the Nyu repo's assets/: twelve moods and nine with an app's prop. */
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
  loadError: null,
} as const satisfies Record<string, NyuPose | "app" | null>;
export type NyuSceneName = keyof typeof NYU_SCENES;

export interface NyuPoseSource {
  src: string;
  /** The same pose at twice the size, for sharp screens. */
  src2x?: string;
  /** Size of `src` in px, so the layout doesn't jump while it loads. */
  width: number;
  height: number;
}

let poses: Partial<Record<NyuPose, NyuPoseSource>> = {};
let appPose: NyuPose = "box";

/**
 * Registers the poses (once, before the first render). `app` is this app's prop pose, used by
 * the scenes marked "app" (see NYU_APP_POSES). Unknown names are ignored.
 */
export function setNyuPoses(map: Partial<Record<string, NyuPoseSource>>, { app }: { app?: NyuPose } = {}) {
  poses = Object.fromEntries(
    Object.entries(map).filter(([name]) => (NYU_POSES as readonly string[]).includes(name)),
  ) as typeof poses;
  if (app) appPose = app;
}

/** The pose a scene shows in this app, or null for none. */
export function scenePose(name: NyuSceneName): NyuPose | null {
  const pose = NYU_SCENES[name];
  return pose === "app" ? appPose : pose;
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
  const source = poses[pose];
  const classes = clsx("nyu", motion !== "none" && `nyu-${motion}`, className);
  if (!source)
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
  return (
    <img
      src={source.src}
      srcSet={source.src2x ? `${source.src} 1x, ${source.src2x} 2x` : undefined}
      width={source.width}
      height={source.height}
      alt={alt}
      draggable={false}
      decoding="async"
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
