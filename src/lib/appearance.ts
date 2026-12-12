import { useEffect, useRef, useSyncExternalStore } from "react";
import { viewTransition } from "./states.js";

/**
 * Theme, contrast and motion. Every app has the same three settings (docs/color.md, motion.md):
 *
 *   Darstellung → Design:     System · Hell · Dunkel        → <html data-theme="light|dark">
 *   Darstellung → Kontrast:   System · Normal · Hoch        → <html data-contrast="normal|high">
 *   Darstellung → Animationen: System · An · Aus           → <html data-motion="full|reduced">
 *   Darstellung → Akzentfarbe: Pink · Violett · Blau · Türkis · Graphit → <html data-accent>
 *
 * The accent is the same in every app of the person's suite when the apps share the setting; Nyu,
 * the logo and the website stay pink whatever it is (--uwu-brand-pink).
 *
 * "System" follows prefers-color-scheme, prefers-contrast and prefers-reduced-motion.
 */

export type ThemeSetting = "system" | "light" | "dark";
export type ContrastSetting = "system" | "normal" | "high";
export type MotionSetting = "system" | "on" | "off";

/** The accent presets in tokens.css, each checked for contrast in all four themes. */
export const ACCENTS = ["pink", "violet", "blue", "teal", "graphite"] as const;
export type Accent = (typeof ACCENTS)[number];
/** German labels for the setting (UI copy). */
export const ACCENT_LABELS: Record<Accent, string> = {
  pink: "Pink",
  violet: "Violett",
  blue: "Blau",
  teal: "Türkis",
  graphite: "Graphit",
};
const isAccent = (value: unknown): value is Accent => ACCENTS.includes(value as Accent);

export interface Appearance {
  theme: ThemeSetting;
  contrast?: ContrastSetting;
  motion?: MotionSetting;
  accent?: Accent;
}

export interface ResolvedAppearance {
  theme: "light" | "dark";
  contrast: "normal" | "high";
  motion: "full" | "reduced";
  accent: Accent;
}

export const QUERIES = {
  dark: "(prefers-color-scheme: dark)",
  contrast: "(prefers-contrast: more)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const;

function matches(query: string) {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
}

/** What the settings mean on this device right now. */
export function resolveAppearance(
  { theme, contrast = "system", motion = "system", accent = "pink" }: Appearance,
  system = {
    dark: matches(QUERIES.dark),
    contrast: matches(QUERIES.contrast),
    reducedMotion: matches(QUERIES.reducedMotion),
  },
): ResolvedAppearance {
  return {
    theme: theme === "system" ? (system.dark ? "dark" : "light") : theme,
    contrast: contrast === "system" ? (system.contrast ? "high" : "normal") : contrast,
    motion: motion === "system" ? (system.reducedMotion ? "reduced" : "full") : motion === "on" ? "full" : "reduced",
    accent: isAccent(accent) ? accent : "pink",
  };
}

/** Writes the resolved appearance onto <html>, where the styles switch. */
export function applyAppearance(resolved: ResolvedAppearance, root: HTMLElement = document.documentElement) {
  root.dataset.theme = resolved.theme;
  root.dataset.contrast = resolved.contrast;
  root.dataset.motion = resolved.motion;
  // Pink is the default in tokens.css; no attribute keeps an admin's branding.css in charge.
  if (resolved.accent === "pink") delete root.dataset.accent;
  else root.dataset.accent = resolved.accent;
}

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (callback) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
      const media = window.matchMedia(query);
      media.addEventListener("change", callback);
      return () => media.removeEventListener("change", callback);
    },
    () => matches(query),
    () => false,
  );
}

/** Resolves the settings against the system and keeps <html> in sync, also when the system changes. */
export function useAppearance(settings: Appearance): ResolvedAppearance {
  const dark = useMediaQuery(QUERIES.dark);
  const contrast = useMediaQuery(QUERIES.contrast);
  const reducedMotion = useMediaQuery(QUERIES.reducedMotion);
  const resolved = resolveAppearance(settings, { dark, contrast, reducedMotion });
  const applied = useRef(false);
  useEffect(() => {
    // The first apply happens before anyone looks (bootScript already set it). Later changes,
    // from the settings or the system, cross-fade over --uwu-duration-theme (1.24).
    if (applied.current && resolved.motion === "full") void viewTransition(() => applyAppearance(resolved));
    else applyAppearance(resolved);
    applied.current = true;
  }, [resolved.theme, resolved.contrast, resolved.motion, resolved.accent]); // eslint-disable-line react-hooks/exhaustive-deps
  return resolved;
}

/**
 * A snippet for index.html's <head>, run before the first paint so a dark app never flashes white.
 * `key` is the localStorage key holding the app's settings JSON with `theme`, `contrast`, `motion`
 * and `accent`.
 */
export function bootScript(key: string) {
  return bootSource(JSON.stringify(key));
}

/**
 * The same as a file, for apps whose CSP forbids inline scripts (`script-src 'self'`): copy
 * `@uwusuite/design/boot.js` next to index.html and load it first, with the settings key:
 *
 *   <script src="/boot.js" data-key="uwumail.settings"></script>
 */
export function bootFile() {
  return bootSource('document.currentScript&&document.currentScript.dataset.key||"uwu.settings"');
}

function bootSource(keyExpression: string) {
  return `(function(){try{var s=JSON.parse(localStorage.getItem(${keyExpression})||"{}");var m=function(q){return matchMedia(q).matches};var r=document.documentElement;var t=s.theme||"system";r.dataset.theme=t==="system"?(m("${QUERIES.dark}")?"dark":"light"):t;var c=s.contrast||"system";r.dataset.contrast=c==="system"?(m("${QUERIES.contrast}")?"high":"normal"):c;var o=s.motion||"system";r.dataset.motion=o==="system"?(m("${QUERIES.reducedMotion}")?"reduced":"full"):(o==="on"?"full":"reduced");var a=s.accent;if(${JSON.stringify(ACCENTS.slice(1))}.indexOf(a)>=0)r.dataset.accent=a}catch(e){}})();`;
}
