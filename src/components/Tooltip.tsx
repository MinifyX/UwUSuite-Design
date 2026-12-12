import { clsx } from "clsx";
import { cloneElement, isValidElement, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface TooltipProps {
  /** The text shown on hover and keyboard focus. Short: a name or a fact, never instructions. */
  content: string;
  children: ReactNode;
  className?: string;
  /** Runs on click or tap, e.g. to show more on touch screens where there is no hover. */
  onActivate?: () => void;
  /**
   * The child is a button or link (an icon in a side rail): the tooltip adds no tab stop of its
   * own and describes the child instead.
   */
  wrapsControl?: boolean;
  /** `right` for icons in a vertical rail, so the tooltip does not cover the next one. */
  side?: "below" | "right";
}

/**
 * A tooltip for a piece of inline text. The trigger is focusable, so the tooltip is reachable by
 * keyboard, and it describes the trigger for screen readers. It is drawn above everything, so a
 * truncated line around the trigger doesn't cut it off. For a button, pass `wrapsControl`.
 */
export function Tooltip({
  content,
  children,
  className,
  onActivate,
  wrapsControl = false,
  side = "below",
}: TooltipProps) {
  const id = useId();
  const trigger = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const show = () => {
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition(
      side === "right"
        ? { left: rect.right + 8, top: rect.top + rect.height / 2 }
        : { left: Math.max(8, Math.min(rect.left, window.innerWidth - 240)), top: rect.bottom + 4 },
    );
  };
  const hide = () => setPosition(null);

  return (
    <>
      <span
        ref={trigger}
        role={onActivate && !wrapsControl ? "button" : undefined}
        tabIndex={wrapsControl ? undefined : 0}
        aria-describedby={wrapsControl ? undefined : id}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={onActivate}
        onKeyDown={(event) => {
          if (event.key === "Escape") hide();
          if (onActivate && !wrapsControl && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onActivate();
          }
        }}
        // Text from outside (a sender's name) keeps its direction marks to itself.
        className={clsx(
          wrapsControl ? "inline-flex" : "rounded outline-hidden [unicode-bidi:isolate] focus-visible:shadow-focus",
          onActivate && "cursor-pointer",
          className,
        )}
      >
        {wrapsControl && isValidElement(children)
          ? cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": id })
          : children}
      </span>
      {typeof document !== "undefined" &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            style={position ?? undefined}
            className={clsx(
              "pointer-events-none fixed z-[var(--uwu-z-tooltip)] w-max max-w-[min(360px,calc(100vw-16px))] rounded-lg bg-ink px-2.5 py-1 text-caption font-medium break-all text-canvas shadow-float",
              side === "right" && "-translate-y-1/2",
              !position && "hidden",
            )}
          >
            {content}
          </span>,
          document.body,
        )}
    </>
  );
}
