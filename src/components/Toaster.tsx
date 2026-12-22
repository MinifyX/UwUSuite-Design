import { clsx } from "clsx";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLabels } from "../lib/labels.js";
import { topModal } from "../lib/modal.js";

export type ToastTone = "info" | "success" | "error";

export interface Toast {
  id: number;
  message: ReactNode;
  tone: ToastTone;
  action?: { label: string; run: () => void };
  /** Replaces the tone icon, e.g. the app's own symbol for "sent". */
  icon?: ReactNode;
  /** A second, quieter line (the iOS toast shows it under the message). */
  detail?: ReactNode;
  /** How often the same toast came in while it was up; shown as "×3" from 2 on. */
  count?: number;
}

type Listener = () => void;

/** Time to notice a toast and read its text, about 15 characters a second. Only strings count. */
const readingMs = ({ message, detail }: Toast) =>
  1500 + 65 * [message, detail].reduce<number>((sum, text) => sum + (typeof text === "string" ? text.length : 0), 0);

/**
 * A tiny toast store. 5 s for info and success, 10 s for a toast with an action (Rückgängig needs
 * time to be read and reached, WCAG 2.2.1), longer when the text takes longer to read. Errors stay
 * until they are closed, unless `errorMs` is set. Five at most: the oldest goes, errors last. The
 * same toast again counts up instead of piling up, but never one with an action: each
 * "Rückgängig" undoes something else.
 * Every app makes one: `export const toasts = createToasts()`.
 */
export function createToasts({ infoMs = 5000, errorMs = Infinity, actionMs = 10000, max = 5 } = {}) {
  let list: Toast[] = [];
  let next = 1;
  const listeners = new Set<Listener>();
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  const emit = () => listeners.forEach((listener) => listener());

  const dismiss = (id: number) => {
    clearTimeout(timers.get(id));
    timers.delete(id);
    list = list.filter((item) => item.id !== id);
    emit();
  };

  const arm = (item: Toast) => {
    clearTimeout(timers.get(item.id));
    const ms = Math.max(item.tone === "error" ? errorMs : item.action ? actionMs : infoMs, readingMs(item));
    // setTimeout(…, Infinity) would fire at once.
    if (ms !== Infinity)
      timers.set(
        item.id,
        setTimeout(() => dismiss(item.id), ms),
      );
  };

  const show = (message: ReactNode, options: Partial<Omit<Toast, "id" | "message">> = {}) => {
    const item: Toast = {
      id: next++,
      message,
      tone: options.tone ?? "info",
      action: options.action,
      icon: options.icon,
      detail: options.detail,
    };
    const same = list.find(
      (old) =>
        !old.action &&
        !item.action &&
        old.tone === item.tone &&
        old.message === item.message &&
        old.detail === item.detail,
    );
    if (same) {
      item.id = same.id;
      item.count = (same.count ?? 1) + 1;
      list = list.filter((old) => old !== same);
    }
    while (list.length >= max) {
      const old = list.find((toast) => toast.tone !== "error") ?? list[0]!;
      clearTimeout(timers.get(old.id));
      timers.delete(old.id);
      list = list.filter((toast) => toast !== old);
    }
    list = [...list, item];
    arm(item);
    emit();
    return item.id;
  };

  return {
    show,
    dismiss,
    /** Holds a toast while the pointer or focus is on it (WCAG 2.2.1). */
    pause(id: number) {
      clearTimeout(timers.get(id));
      timers.delete(id);
    },
    /** Gives a held toast its full time again. */
    resume(id: number) {
      const item = list.find((toast) => toast.id === id);
      if (item && !timers.has(id)) arm(item);
    },
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get: () => list,
  };
}

export type ToastStore = ReturnType<typeof createToasts>;

const ICONS = { info: Info, success: CircleCheck, error: CircleAlert } as const;

/** The "×3" of a repeated toast. */
export function ToastCount({ count = 1 }: { count?: number }) {
  if (count < 2) return null;
  return (
    <span className="shrink-0 rounded-full bg-toast-accent px-2 py-0.5 text-caption font-bold text-toast tabular-nums">
      ×{count}
    </span>
  );
}

/**
 * The toast stack: bottom centre on desktop, top on phones. Inverted colours, so it stands out.
 * Several lie on top of each other, the newest in front; pointer, tap or focus fans them out and
 * holds them all.
 */
export function Toaster({ store }: { store: ToastStore }) {
  const toasts = useSyncExternalStore(store.subscribe, store.get, store.get);
  const labels = useLabels();
  // Inside the topmost open modal dialog, the stack is in its top layer and not inert.
  const host = useSyncExternalStore(topModal.subscribe, topModal.get, () => null);
  const root = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused;
  /** The button in the stack the keyboard is on, and where focus was before. */
  const keyboard = useRef<{ on: HTMLElement; from: HTMLElement | null } | null>(null);

  useEffect(() => {
    // A closed toast, or a closed dialog around the stack, takes the focus along without a blur event:
    // go on to the newest toast left, or back, unless focus already went elsewhere.
    if (keyboard.current && !keyboard.current.on.isConnected) {
      const lost = document.activeElement === document.body;
      const { from } = keyboard.current;
      const next = lost && [...(root.current?.querySelectorAll("button") ?? [])].pop();
      if (lost) (next || from)?.focus();
      // Still the keyboard, whatever the browser makes of :focus-visible after focus().
      keyboard.current = next ? { on: next, from } : null;
    }
    setFocused(!!root.current?.contains(document.activeElement));
    if (toasts.length === 0) setHovered(false);
  }, [toasts, host]);

  useEffect(() => {
    if (held) toasts.forEach((item) => store.pause(item.id));
  }, [held, toasts, store]);

  useEffect(() => {
    if (held) return () => store.get().forEach((item) => store.resume(item.id));
  }, [held, store]);

  useEffect(() => {
    if (!hovered) return;
    // No pointerleave comes when the toast under the pointer was closed, or after a tap.
    const over = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setHovered(false);
    };
    // A tap into an iframe (a mail body) only shows here as the window losing focus.
    const blur = () => setHovered(false);
    document.addEventListener("pointerover", over);
    window.addEventListener("blur", blur);
    return () => {
      document.removeEventListener("pointerover", over);
      window.removeEventListener("blur", blur);
    };
  }, [hovered]);

  const stack = (
    <div
      ref={root}
      aria-live="polite"
      data-uwu-toaster
      data-open={held || undefined}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setHovered(false);
      }}
      onFocus={(event) => {
        setFocused(true);
        const from = keyboard.current ? keyboard.current.from : (event.relatedTarget as HTMLElement | null);
        keyboard.current = event.target.matches(":focus-visible") ? { on: event.target, from } : null;
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setFocused(false);
        keyboard.current = null;
      }}
      className={clsx(
        "fixed bottom-5 left-1/2 z-[var(--uwu-z-toast)] flex w-[min(440px,calc(100vw-32px))] -translate-x-1/2 flex-col items-center gap-2 phone:top-2 phone:bottom-auto phone:flex-col-reverse",
        // Open, the gaps belong to the stack too, or it would close on the way to the next toast.
        held ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      {toasts.map((item, index) => {
        const Glyph = ICONS[item.tone];
        const behind = held ? 0 : toasts.length - 1 - index;
        return (
          <div
            key={item.id}
            role={item.tone === "error" ? "alert" : "status"}
            className={clsx(
              // Five fit the window; a longer text scrolls in its toast, with the buttons kept in view.
              "pointer-events-auto flex max-h-[max(60px,calc(20dvh-16px))] w-full items-center gap-3 rounded-2xl bg-toast py-2.5 pr-2 pl-4 text-meta font-medium text-toast-ink shadow-float transition-[translate,scale] duration-200 ease-uwu",
              toasts.length > 1 && !held && "ring-1 ring-toast-ink/25",
              // Behind the front one a toast takes its size and shows only an edge.
              behind === 0
                ? "relative animate-slide-up overflow-y-auto"
                : "absolute inset-0 origin-top overflow-hidden *:opacity-0 phone:origin-bottom",
              behind === 1 && "-translate-y-2 scale-95 phone:translate-y-2",
              behind > 1 && "-translate-y-4 scale-90 phone:translate-y-4",
            )}
          >
            <span className="relative shrink-0">
              {item.icon ?? (
                <Glyph
                  className={clsx("size-[18px]", item.tone === "error" ? "text-toast-danger" : "text-toast-accent")}
                  strokeWidth={1.8}
                  aria-hidden
                />
              )}
            </span>
            {/* my-auto: centred, but an overflowing text starts at the top and can be scrolled to. */}
            <span className="my-auto min-w-0 flex-1 wrap-anywhere">
              {item.message}
              {item.detail && <span className="block font-normal opacity-75">{item.detail}</span>}
            </span>
            <ToastCount count={item.count} />
            {item.action && (
              <button
                type="button"
                onClick={() => {
                  store.dismiss(item.id);
                  item.action?.run();
                }}
                className="sticky inset-y-0 shrink-0 rounded-full px-3 py-1.5 text-meta font-bold text-toast-accent hover:bg-toast-ink/10"
              >
                {item.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label={labels.close}
              onClick={() => store.dismiss(item.id)}
              className="sticky inset-y-0 grid size-7 shrink-0 place-items-center rounded-full opacity-70 hover:bg-toast-ink/10 hover:opacity-100"
            >
              <X className="size-4" strokeWidth={1.8} aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
  return host ? createPortal(stack, host) : stack;
}
