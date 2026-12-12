/**
 * Waiting, scrolling, window focus and view transitions (docs/states.md). The CSS half lives in
 * motion.css; everything here does nothing visible under reduced motion except what it must.
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { motionAllowed, tokenMs } from "./motion.js";

/**
 * Whether to show a spinner or skeleton for `busy`. It appears only once `busy` lasted
 * `--uwu-delay-spinner` (400 ms), so fast answers never flash one, and then stays at least
 * `--uwu-spinner-min` (500 ms), so it never blinks.
 */
export function useDelayedVisible(busy: boolean, { delay, min }: { delay?: number; min?: number } = {}): boolean {
  const [visible, setVisible] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    if (busy) {
      const wait = delay ?? tokenMs("--uwu-delay-spinner", 400);
      const timer = setTimeout(() => {
        shownAt.current = Date.now();
        setVisible(true);
      }, wait);
      return () => clearTimeout(timer);
    }
    if (!visible) return undefined;
    const rest = (min ?? tokenMs("--uwu-spinner-min", 500)) - (Date.now() - shownAt.current);
    if (rest <= 0) {
      setVisible(false);
      return undefined;
    }
    const timer = setTimeout(() => setVisible(false), rest);
    return () => clearTimeout(timer);
  }, [busy, visible, delay, min]);
  return visible;
}

/**
 * True once `ref` (a scrolling element; the window when null) has scrolled more than `threshold`
 * pixels. Put the result on a `.uwu-scroll-header` as `data-scrolled`.
 */
export function useScrolled(ref?: RefObject<HTMLElement | null> | null, threshold = 1): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const target: HTMLElement | Window = ref?.current ?? window;
    const read = () => setScrolled((target instanceof Window ? target.scrollY : target.scrollTop) > threshold);
    read();
    target.addEventListener("scroll", read, { passive: true });
    return () => target.removeEventListener("scroll", read);
  }, [ref, threshold]);
  return scrolled;
}

/**
 * Tracks whether the app's window has focus and writes `<html data-window="active|inactive">`, so
 * selection and the nav pill mute like native windows do. Returns the same as a boolean.
 */
export function useWindowActive(): boolean {
  const [active, setActive] = useState(() => typeof document === "undefined" || document.hasFocus());
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const now = document.visibilityState === "visible" && document.hasFocus();
      root.dataset.window = now ? "active" : "inactive";
      setActive(now);
    };
    update();
    window.addEventListener("focus", update);
    window.addEventListener("blur", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.removeEventListener("focus", update);
      window.removeEventListener("blur", update);
      document.removeEventListener("visibilitychange", update);
      delete root.dataset.window;
    };
  }, []);
  return active;
}

type StartViewTransition = (update: () => void) => { finished: Promise<void> };

/**
 * Runs `update` (a state change that redraws the page) inside a View Transition, so the old and
 * the new state cross-fade and elements with the same `sharedName()` fly from one place to the
 * other. Without the API or under reduced motion it just runs `update`.
 */
export function viewTransition(update: () => void): Promise<void> {
  const start = (document as Document & { startViewTransition?: StartViewTransition }).startViewTransition;
  if (!start || !motionAllowed()) {
    update();
    return Promise.resolve();
  }
  return start.call(document, update).finished.catch(() => undefined);
}

/**
 * A `view-transition-name` for an element that appears on both sides of a transition (the
 * avatar in a list row and on the detail page). Unique per id; ids may contain any characters.
 */
export function sharedName(kind: string, id: string | number): { viewTransitionName: string } {
  const safe = `${kind}-${id}`.replace(/[^a-zA-Z0-9_-]/g, (c) => `_${c.charCodeAt(0).toString(16)}`);
  return { viewTransitionName: `uwu-${safe}` };
}

/**
 * Lets an element leave before it is removed: fades and slides it out over `--uwu-duration-leave`,
 * then calls `done` (which removes it from state). Under reduced motion `done` runs at once.
 */
export function leave(element: HTMLElement | null, done: () => void): void {
  if (!element || !motionAllowed() || typeof element.animate !== "function") return done();
  const animation = element.animate(
    [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(-4px) scale(0.98)" },
    ],
    { duration: tokenMs("--uwu-duration-leave", 160), easing: "cubic-bezier(0.2, 0.9, 0.3, 1)", fill: "forwards" },
  );
  animation.finished.then(done, done);
}
