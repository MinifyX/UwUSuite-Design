import { clsx } from "clsx";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { useSyncExternalStore, type ReactNode } from "react";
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
}

type Listener = () => void;

/**
 * A tiny toast store. 5 s for info and success, 9 s for errors, 10 s for a toast with an action
 * (Rückgängig needs time to be read and reached, WCAG 2.2.1), four at most (the oldest goes).
 * Every app makes one: `export const toasts = createToasts()`.
 */
export function createToasts({ infoMs = 5000, errorMs = 9000, actionMs = 10000, max = 4 } = {}) {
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

  const arm = (item: Toast) =>
    timers.set(
      item.id,
      setTimeout(() => dismiss(item.id), item.tone === "error" ? errorMs : item.action ? actionMs : infoMs),
    );

  const show = (message: ReactNode, options: Partial<Omit<Toast, "id" | "message">> = {}) => {
    const item: Toast = {
      id: next++,
      message,
      tone: options.tone ?? "info",
      action: options.action,
      icon: options.icon,
      detail: options.detail,
    };
    const drop = Math.max(0, list.length - (max - 1));
    list.slice(0, drop).forEach((old) => clearTimeout(timers.get(old.id)));
    list = [...list.slice(drop), item];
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

/** The toast stack: bottom centre on desktop, top on phones. Inverted colours, so it stands out. */
export function Toaster({ store }: { store: ToastStore }) {
  const toasts = useSyncExternalStore(store.subscribe, store.get, store.get);
  const labels = useLabels();
  // Inside the topmost open modal dialog, the stack is in its top layer and not inert.
  const host = useSyncExternalStore(topModal.subscribe, topModal.get, () => null);
  const stack = (
    <div
      aria-live="polite"
      data-uwu-toaster
      className="pointer-events-none fixed bottom-5 left-1/2 z-[var(--uwu-z-toast)] flex w-[min(440px,calc(100vw-32px))] -translate-x-1/2 flex-col items-center gap-2 phone:top-2 phone:bottom-auto"
    >
      {toasts.map((item) => {
        const Glyph = ICONS[item.tone];
        return (
          <div
            key={item.id}
            role={item.tone === "error" ? "alert" : "status"}
            onPointerEnter={() => store.pause(item.id)}
            onFocus={() => store.pause(item.id)}
            onPointerLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement)) store.resume(item.id);
            }}
            onBlur={(event) => {
              const toast = event.currentTarget;
              if (!toast.contains(event.relatedTarget as Node | null) && !toast.matches(":hover"))
                store.resume(item.id);
            }}
            className="pointer-events-auto flex w-full animate-slide-up items-center gap-3 rounded-2xl bg-toast py-2.5 pr-2 pl-4 text-meta font-medium text-toast-ink shadow-float"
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
            <span className="flex-1">
              {item.message}
              {item.detail && <span className="block font-normal opacity-75">{item.detail}</span>}
            </span>
            {item.action && (
              <button
                type="button"
                onClick={() => {
                  store.dismiss(item.id);
                  item.action?.run();
                }}
                className="shrink-0 rounded-full px-3 py-1.5 text-meta font-bold text-toast-accent hover:bg-toast-ink/10"
              >
                {item.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label={labels.close}
              onClick={() => store.dismiss(item.id)}
              className="grid size-7 shrink-0 place-items-center rounded-full opacity-70 hover:bg-toast-ink/10 hover:opacity-100"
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
