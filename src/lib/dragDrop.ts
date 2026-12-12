/**
 * Drag and drop of list rows onto targets such as folders (docs/motion.md, dragdrop.css).
 *
 * The browser's own drag runs underneath (so the OS cursor, Esc and other windows behave as
 * usual), but it only shows a transparent pixel: the ghost card is ours, follows the pointer,
 * tilts with the movement and flies into the target on drop.
 *
 * What a drop carries stays in this module and is never read back from the DataTransfer: another
 * app or web page can offer a drag of any type with data of its choosing, and dropping that on a
 * folder must not move anything.
 */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { motionAllowed } from "./motion.js";

/** One card of the ghost: e.g. the sender and the subject. */
export interface DragCard {
  title: string;
  detail?: string;
}

export interface DragOptions<T> {
  /** What a target's `onDrop` gets. */
  data: T;
  /** The rows being dragged; the first is drawn, up to two more fan out behind it. */
  cards: readonly DragCard[];
  /** The number on the badge; defaults to the number of cards. No badge for one. */
  count?: number;
  /** DataTransfer type, for the looks of the drag only. */
  type?: string;
  effectAllowed?: DataTransfer["effectAllowed"];
}

type Point = { x: number; y: number };

interface Session {
  data: unknown;
  ghost: HTMLElement;
  at: Point;
  tilt: number;
  /** The `[data-uwu-drop]` element under the pointer. */
  hovered: Element | null;
  stop: () => void;
}

/** What hooks read: replaced as a whole on every change, so `useSyncExternalStore` sees it. */
interface Snapshot {
  data: unknown;
  hovered: Element | null;
}

const IDLE: Snapshot = { data: null, hovered: null };
let session: Session | null = null;
let snapshot: Snapshot = IDLE;
const listeners = new Set<() => void>();

function publish() {
  snapshot = session ? { data: session.data, hovered: session.hovered } : IDLE;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const getSnapshot = () => snapshot;

/** Resting tilt of the card, and how far movement may swing it either way. */
const TILT = -2;
const SWING = 9;

function buildGhost(cards: readonly DragCard[], count: number): HTMLElement {
  const ghost = document.createElement("div");
  ghost.className = "uwu-drag-ghost";
  ghost.setAttribute("aria-hidden", "true");
  const stack = document.createElement("div");
  stack.className = "uwu-drag-stack";
  const [first, ...rest] = cards.length > 0 ? cards : [{ title: "" }];
  const front = document.createElement("div");
  front.className = "uwu-drag-card";
  const title = document.createElement("span");
  title.className = "uwu-drag-title";
  title.textContent = first!.title;
  front.append(title);
  if (first!.detail) {
    const detail = document.createElement("span");
    detail.className = "uwu-drag-detail";
    detail.textContent = first!.detail;
    front.append(detail);
  }
  stack.append(front);
  const behind = Math.min(2, Math.max(rest.length, count - 1));
  for (let i = 1; i <= behind; i++) {
    const back = document.createElement("div");
    back.className = "uwu-drag-card";
    back.dataset.back = String(i);
    stack.append(back);
  }
  if (count > 1) {
    const badge = document.createElement("span");
    badge.className = "uwu-drag-count";
    badge.textContent = count > 999 ? "999+" : String(count);
    stack.append(badge);
  }
  ghost.append(stack);
  return ghost;
}

function place(ghost: HTMLElement, at: Point, tilt: number) {
  ghost.style.setProperty("--uwu-drag-x", `${at.x}px`);
  ghost.style.setProperty("--uwu-drag-y", `${at.y}px`);
  ghost.style.setProperty("--uwu-drag-tilt", `${tilt.toFixed(2)}deg`);
}

/**
 * Starts dragging rows: call it from the row's `onDragStart`. The drag ends by itself when it is
 * dropped on a target (`useDropTarget`), dropped elsewhere or cancelled with Esc.
 */
export function startDrag<T>(event: Pick<DragEvent, "dataTransfer" | "clientX" | "clientY">, options: DragOptions<T>) {
  const transfer = event.dataTransfer;
  if (!transfer) return;
  endDrag();
  const count = options.count ?? options.cards.length;
  transfer.setData(options.type ?? "application/x-uwu-drag", String(count));
  transfer.effectAllowed = options.effectAllowed ?? "move";

  // The OS drag image: a transparent pixel. It has to be in the document while dragstart runs.
  const blank = document.createElement("div");
  blank.className = "uwu-drag-blank";
  document.body.append(blank);
  transfer.setDragImage?.(blank, 0, 0);
  setTimeout(() => blank.remove(), 0);

  const ghost = buildGhost(options.cards, count);
  const at = { x: event.clientX, y: event.clientY };
  place(ghost, at, TILT);
  document.body.append(ghost);

  const moving = motionAllowed();
  let armed = false;
  const over = (e: DragEvent) => {
    const current = session;
    if (!current) return;
    // Some engines report 0, 0 for a moment while the pointer is outside the window.
    if (e.clientX === 0 && e.clientY === 0) return;
    if (!armed) {
      // A source row removed during the drag never sends dragend; the first move after it does.
      armed = true;
      window.addEventListener("pointermove", ended, true);
      window.addEventListener("mousemove", ended, true);
    }
    const dx = e.clientX - current.at.x;
    current.at = { x: e.clientX, y: e.clientY };
    if (moving) current.tilt += (Math.max(-SWING, Math.min(SWING, TILT + dx * 0.8)) - current.tilt) * 0.35;
    delete current.ghost.dataset.hidden;
    place(current.ghost, current.at, current.tilt);
    const target = e.target instanceof Element ? e.target.closest("[data-uwu-drop]") : null;
    if (target !== current.hovered) {
      current.hovered = target;
      publish();
    }
  };
  const left = (e: DragEvent) => {
    // Out of the window: the OS draws the drag there, so the card waits at the edge hidden.
    if (e.relatedTarget === null && session) {
      session.ghost.dataset.hidden = "";
      if (session.hovered) {
        session.hovered = null;
        publish();
      }
    }
  };
  const ended = () => endDrag();
  document.addEventListener("dragover", over, true);
  document.addEventListener("dragleave", left, true);
  document.addEventListener("dragend", ended, true);

  session = {
    data: options.data,
    ghost,
    at,
    tilt: TILT,
    hovered: null,
    stop() {
      document.removeEventListener("dragover", over, true);
      document.removeEventListener("dragleave", left, true);
      document.removeEventListener("dragend", ended, true);
      window.removeEventListener("pointermove", ended, true);
      window.removeEventListener("mousemove", ended, true);
    },
  };
  publish();
}

/** Where a pointer drop lands on a target: in front of it, behind it, or into it (a group). */
export type DropEdge = "before" | "after" | "inside";

export interface PointerDragOptions<T> {
  data: T;
  cards: readonly DragCard[];
  count?: number;
  /**
   * Whether an element marked `data-uwu-pointer-drop` takes this drag, and where; null refuses
   * it. `edgeByHalf` is the usual answer for rows in a list.
   */
  accept: (element: HTMLElement, point: Point) => DropEdge | null;
  onDrop: (target: { element: HTMLElement; edge: DropEdge; data: T }) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

/** How far the pointer has to move before a press becomes a drag, so a click stays a click. */
const POINTER_THRESHOLD = 5;

/**
 * Dragging inside the app with pointer events instead of HTML5 drag and drop. For Tauri on
 * Windows, whose file drop (files from Explorer) swallows the webview's HTML5 drag events; also
 * the same for mouse, pen and touch. Call it from the row's `onPointerDown`. The ghost is the same
 * card as startDrag's; the target under the pointer gets `data-uwu-drop="over"` (inside) or
 * `data-uwu-drop-edge="before|after"` (a line). Esc cancels; the click after a drag is swallowed.
 */
export function startPointerDrag<T>(
  event: Pick<PointerEvent, "button" | "clientX" | "clientY" | "pointerId">,
  options: PointerDragOptions<T>,
) {
  if (event.button !== 0) return;
  const start = { x: event.clientX, y: event.clientY };
  const { pointerId } = event;
  const count = options.count ?? options.cards.length;
  let ghost: HTMLElement | null = null;
  let over: HTMLElement | null = null;
  let edge: DropEdge | null = null;

  const mark = (element: HTMLElement | null, next: DropEdge | null) => {
    if (element === over && next === edge) return;
    if (over) {
      delete over.dataset.uwuDrop;
      delete over.dataset.uwuDropEdge;
    }
    over = element;
    edge = next;
    if (!element || !next) return;
    if (next === "inside") element.dataset.uwuDrop = "over";
    else element.dataset.uwuDropEdge = next;
  };

  const move = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    const at = { x: e.clientX, y: e.clientY };
    if (!ghost) {
      if (Math.hypot(at.x - start.x, at.y - start.y) < POINTER_THRESHOLD) return;
      ghost = buildGhost(options.cards, count);
      document.body.append(ghost);
      document.documentElement.dataset.uwuDragging = "";
      options.onStart?.();
    }
    place(ghost, at, TILT);
    let found: HTMLElement | null = null;
    let foundEdge: DropEdge | null = null;
    for (const element of document.elementsFromPoint(at.x, at.y)) {
      const candidate = element instanceof HTMLElement ? element.closest<HTMLElement>("[data-uwu-pointer-drop]") : null;
      if (!candidate || ghost.contains(candidate)) continue;
      const accepted = options.accept(candidate, at);
      if (accepted) {
        found = candidate;
        foundEdge = accepted;
        break;
      }
    }
    mark(found, foundEdge);
  };

  const finish = (drop: boolean) => {
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("pointerup", up, true);
    window.removeEventListener("pointercancel", cancel, true);
    window.removeEventListener("keydown", escape, true);
    if (!ghost) return;
    ghost.remove();
    delete document.documentElement.dataset.uwuDragging;
    // The click that follows a drag must not also open or select the row.
    const swallow = (click: MouseEvent) => {
      click.stopPropagation();
      click.preventDefault();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", swallow, true), 0);
    const target = over && edge ? { element: over, edge, data: options.data } : null;
    mark(null, null);
    options.onEnd?.();
    if (drop && target) options.onDrop(target);
  };
  const up = (e: PointerEvent) => e.pointerId === pointerId && finish(true);
  const cancel = (e: PointerEvent) => e.pointerId === pointerId && finish(false);
  const escape = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !ghost) return;
    e.preventDefault();
    e.stopPropagation();
    finish(false);
  };
  window.addEventListener("pointermove", move, true);
  window.addEventListener("pointerup", up, true);
  window.addEventListener("pointercancel", cancel, true);
  window.addEventListener("keydown", escape, true);
}

/** The upper half of a row means in front of it, the lower half behind it. */
export function edgeByHalf(element: HTMLElement, point: Point): "before" | "after" {
  const rect = element.getBoundingClientRect();
  return point.y < rect.top + rect.height / 2 ? "before" : "after";
}

/** Ends the drag. With a target the card flies into it and the target bounces; else it fades. */
export function endDrag(into?: Element | null) {
  const current = session;
  if (!current) return;
  session = null;
  current.stop();
  publish();
  const { ghost, at } = current;
  if (!motionAllowed() || typeof ghost.animate !== "function") {
    ghost.remove();
    return;
  }
  const from = `translate(${at.x}px, ${at.y}px)`;
  if (into?.isConnected) {
    const box = into.getBoundingClientRect();
    // Into the row's icon end, where a folder's symbol sits.
    const to = `translate(${box.left + Math.min(28, box.width / 2)}px, ${box.top + box.height / 2}px)`;
    const fly = ghost.animate(
      [
        { transform: `${from} scale(1)`, opacity: 1 },
        { transform: `${to} scale(0.15)`, opacity: 0 },
      ],
      { duration: 360, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" },
    );
    const land = () => {
      ghost.remove();
      into.removeAttribute("data-uwu-landed");
      // Restart the bounce when two drops land in a row.
      void (into as HTMLElement).offsetWidth;
      into.setAttribute("data-uwu-landed", "");
      setTimeout(() => into.removeAttribute("data-uwu-landed"), 700);
    };
    fly.finished.then(land, land);
    return;
  }
  const fade = ghost.animate(
    [
      { transform: `${from} scale(1)`, opacity: 1 },
      { transform: `${from} scale(0.9)`, opacity: 0 },
    ],
    { duration: 160, easing: "ease-out", fill: "forwards" },
  );
  const gone = () => ghost.remove();
  fade.finished.then(gone, gone);
}

/** The data of the drag in progress (from `startDrag`), or null. Re-renders when it changes. */
export function useActiveDrag<T>(): T | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => IDLE).data as T | null;
}

/** How a target looks during a drag: empty when nothing is dragged. */
export type DropState = "ready" | "over" | "blocked" | undefined;

export interface DropTargetOptions<T> {
  /** Whether this target takes the drag; it is shown dimmed and refuses the drop when not. */
  accepts: (data: T) => boolean;
  onDrop: (data: T) => void;
  /** Called once the pointer rested on the target for `springMs` (e.g. to open a collapsed folder). */
  onSpringOpen?: () => void;
  springMs?: number;
  dropEffect?: DataTransfer["dropEffect"];
}

/**
 * Makes an element a drop target for `startDrag`. Spread `props` on it: they set `ref`,
 * `data-uwu-drop` (dragdrop.css draws the states) and the drag handlers.
 */
export function useDropTarget<T, E extends HTMLElement = HTMLDivElement>(options: DropTargetOptions<T>) {
  const [element, setElement] = useState<E | null>(null);
  const { data, hovered } = useSyncExternalStore(subscribe, getSnapshot, () => IDLE);
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  const active = data !== null;
  const accepted = active && options.accepts(data as T);
  const isOver = active && hovered !== null && hovered === element;
  const state: DropState = !active ? undefined : !accepted ? "blocked" : isOver ? "over" : "ready";

  useEffect(() => {
    if (!isOver || !latest.current.onSpringOpen) return;
    const timer = setTimeout(() => latest.current.onSpringOpen?.(), latest.current.springMs ?? 600);
    return () => clearTimeout(timer);
  }, [isOver]);

  const take = (event: { preventDefault(): void; dataTransfer: DataTransfer | null }) => {
    const current = session;
    if (!current || !latest.current.accepts(current.data as T)) return null;
    event.preventDefault();
    return current;
  };

  return {
    state,
    props: {
      ref: setElement,
      "data-uwu-drop": state,
      onDragOver(event: { preventDefault(): void; dataTransfer: DataTransfer | null }) {
        if (take(event) && event.dataTransfer) event.dataTransfer.dropEffect = latest.current.dropEffect ?? "move";
      },
      onDrop(event: { preventDefault(): void; dataTransfer: DataTransfer | null }) {
        const current = take(event);
        if (!current) return;
        endDrag(element);
        latest.current.onDrop(current.data as T);
      },
    },
  };
}

/** Scrolls `ref` while a drag rests near its top or bottom edge, faster the closer it gets. */
export function useDragAutoScroll(ref: RefObject<HTMLElement | null>, edge = 48) {
  const { data } = useSyncExternalStore(subscribe, getSnapshot, () => IDLE);
  const active = data !== null;
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    let pointer: Point | null = null;
    let frame = 0;
    const track = (e: DragEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
    };
    const step = () => {
      frame = requestAnimationFrame(step);
      if (!pointer) return;
      const box = el.getBoundingClientRect();
      if (pointer.x < box.left || pointer.x > box.right) return;
      const top = pointer.y - box.top;
      const bottom = box.bottom - pointer.y;
      if (top >= 0 && top < edge) el.scrollTop -= Math.ceil(((edge - top) / edge) * 14);
      else if (bottom >= 0 && bottom < edge) el.scrollTop += Math.ceil(((edge - bottom) / edge) * 14);
    };
    document.addEventListener("dragover", track, true);
    frame = requestAnimationFrame(step);
    return () => {
      document.removeEventListener("dragover", track, true);
      cancelAnimationFrame(frame);
    };
  }, [active, ref, edge]);
}

/**
 * Lets the rows of a list glide to their new places when rows go or come (FLIP): mark each row
 * with `data-uwu-flip="<id>"`, pass the ids in order as `key`. Rows that only moved because of
 * scrolling or a resize don't animate; only a change of `key` does.
 */
export function useFlip(ref: RefObject<HTMLElement | null>, key: string) {
  const tops = useRef<Map<string, number> | null>(null);
  const lastKey = useRef(key);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const changed = lastKey.current !== key;
    lastKey.current = key;
    const animate = changed && tops.current !== null && motionAllowed();
    const next = new Map<string, number>();
    for (const el of root.querySelectorAll<HTMLElement>("[data-uwu-flip]")) {
      const id = el.dataset.uwuFlip!;
      const top = el.offsetTop;
      next.set(id, top);
      const before = tops.current?.get(id);
      if (animate && before !== undefined && before !== top && typeof el.animate === "function") {
        el.animate([{ transform: `translateY(${before - top}px)` }, { transform: "translateY(0)" }], {
          duration: 280,
          easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
        });
      }
    }
    tops.current = next;
  });
}
