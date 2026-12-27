import { clsx } from "clsx";
import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { useLabels } from "../lib/labels.js";
import { closeModal, showModal } from "../lib/modal.js";
import { IconButton } from "./Button.js";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  /** Id of a heading inside `children` that names the dialog, for dialogs without a `title`. */
  labelledBy?: string;
  /** Id of the text that explains the question (aria-describedby), read when the dialog opens. */
  describedBy?: string;
  children: ReactNode;
  /** sm 420 confirmations · md 560 forms · lg 860 settings · viewer 1200 full height. */
  width?: "sm" | "md" | "lg" | "viewer";
  /** "warning" for questions that throw something away or can't be undone. */
  tone?: "default" | "warning";
  footer?: ReactNode;
  className?: string;
  /**
   * True lets a click beside the window close it. Off by default, so a stray click never throws
   * input away: the X, Escape and the dialog's own buttons close on purpose.
   */
  closeOnOutsideClick?: boolean;
  /** Keeps the dialog from opening, e.g. while the app lock covers the window. */
  held?: boolean;
  /** Pads the body like the header (24 px at the sides), for plain text and forms. */
  padded?: boolean;
  /**
   * Keeps the height the same whatever the content (`lg`, settings with sections): 660 px or the
   * window, so switching sections doesn't make it jump.
   */
  fixedHeight?: boolean;
}

/**
 * Modal built on <dialog>: focus trapping, Escape and the backdrop come from the browser. Dialogs
 * opened from inside another stack: Escape closes only the innermost one.
 */
export function Dialog({
  open,
  onClose,
  title,
  labelledBy,
  describedBy,
  children,
  width = "md",
  tone = "default",
  footer,
  className,
  closeOnOutsideClick = false,
  held = false,
  padded = false,
  fixedHeight = false,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const labels = useLabels();
  const titleId = useId();
  const shown = open && !held;

  // A layout effect, so an unmount closes the <dialog> while it is still in the document: a
  // removed one gives focus back to nobody.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !shown) return;
    const before = document.activeElement as HTMLElement | null;
    if (!dialog.open) {
      showModal(dialog);
      // showModal() starts on the X in the header. Start on what the caller focused (autoFocus),
      // on [data-autofocus], or on the first control instead, skipping [data-secondary]: so Enter
      // never answers a risky question (trust this key, forget all devices) by accident. With only
      // such buttons the dialog itself takes focus.
      const start = dialog.contains(before)
        ? before
        : (dialog.querySelector<HTMLElement>("[data-autofocus]") ??
          [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].find(
            (el) => !header.current?.contains(el) && !el.closest("[data-secondary]"),
          ) ??
          dialog);
      if (start === dialog) dialog.tabIndex = -1;
      start?.focus();
    }
    return () => {
      closeModal(dialog);
      // The browser returns focus on close(); this covers one that didn't.
      const now = document.activeElement;
      if (before && !dialog.contains(before) && (!now || now === document.body || dialog.contains(now)))
        before.focus?.();
    };
  }, [shown]);

  // A long text without any control in it must still scroll by keyboard.
  // shortcut: measured when the dialog renders, not on resize; use a ResizeObserver if that is missed.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    if (el.scrollHeight > el.clientHeight && !el.querySelector(FOCUSABLE)) el.tabIndex = 0;
    else el.removeAttribute("tabindex");
  });

  return (
    <dialog
      ref={ref}
      aria-labelledby={title !== undefined ? titleId : labelledBy}
      aria-describedby={describedBy}
      onCancel={(event) => {
        // The browser fires `cancel` only at the topmost modal, but React hands it on up the
        // component tree, so a dialog opened from inside another would close both. Only the
        // dialog it was fired at answers it.
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // The browser can close it on its own (e.g. the Android back gesture); tell the caller.
        // A late event from a close before a reopen (StrictMode) finds it open again: ignored.
        if (event.target === ref.current && shown && !ref.current.open) onClose();
      }}
      onClick={(event) => {
        if (closeOnOutsideClick && event.target === ref.current) onClose();
      }}
      className={clsx(
        "m-auto max-h-[min(720px,calc(100svh-48px))] w-[calc(100vw-48px)] overflow-hidden overscroll-contain rounded-dialog border border-line bg-surface p-0 text-ink shadow-float backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-[var(--uwu-backdrop)] backdrop:backdrop-blur-[2px] open:flex open:animate-pop open:flex-col",
        tone === "warning" && "border-t-4 border-t-warning",
        width === "sm" && "max-w-[420px]",
        width === "md" && "max-w-[560px]",
        width === "lg" && "max-w-[860px]",
        width === "viewer" && "h-[calc(100svh-48px)] max-h-none max-w-[1200px]",
        fixedHeight && width !== "viewer" && "h-[min(660px,calc(100svh-48px))]",
        // Phones: everything but small confirmations fills the screen, clear of the notch and the
        // home indicator (env() is 0 without viewport-fit=cover).
        width !== "sm" &&
          "phone:h-full phone:max-h-none phone:w-full phone:max-w-none phone:rounded-none phone:border-0 phone:pt-[env(safe-area-inset-top)] phone:pb-[env(safe-area-inset-bottom)]",
        className,
      )}
    >
      {/* Safari sizes a <dialog> as fit-content, and in WebKit that is 0 for a column whose items
          have flex-basis 0 (flex-1) or a percentage height. So items start from their content
          (flex-auto) and shrink from there (min-h-0). Never flex-1 or h-full in here. */}
      {open && (
        <div className="flex min-h-0 flex-auto flex-col">
          {title !== undefined && (
            <header ref={header} className="flex items-center justify-between gap-4 px-6 pt-5 pb-2">
              <h2 id={titleId} className={clsx("text-section font-bold", tone === "warning" && "text-warning-ink")}>
                {title}
              </h2>
              <IconButton icon={X} label={labels.close} onClick={onClose} />
            </header>
          )}
          <div
            ref={body}
            className={clsx(
              "min-h-0 flex-auto overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              padded && "px-6 pt-2 pb-5 phone:px-4",
            )}
          >
            {children}
          </div>
          {/* Phones: the buttons share the row and grow to fill it. What doesn't fit wraps onto a
              line of its own at full width, so a third button (the primary one comes last) gets a
              whole row instead of being squeezed. */}
          {footer && (
            <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline px-6 py-4 phone:px-4 phone:[&>a]:flex-auto phone:[&>button]:flex-auto">
              {footer}
            </footer>
          )}
        </div>
      )}
    </dialog>
  );
}
