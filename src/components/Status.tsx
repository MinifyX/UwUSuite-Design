import { clsx } from "clsx";
import type { ReactNode } from "react";

export type StatusState = "online" | "connecting" | "offline" | "error" | "danger";

const DOTS: Record<StatusState, string> = {
  online: "bg-success",
  // The one place pink means a state: something is starting, and it pulses.
  connecting: "bg-accent animate-pulse-soft",
  offline: "bg-offline",
  error: "bg-warning",
  // Broken, not just in need of a look: a failed check, a stopped service.
  danger: "bg-danger",
};

/** A state dot: mint is ready, pink pulses while starting, grey is off, amber needs attention, red is broken. */
export function StatusDot({ state, className }: { state: StatusState; className?: string }) {
  return <span className={clsx("inline-block size-2 shrink-0 rounded-full", DOTS[state], className)} aria-hidden />;
}

/** "● Bereit als „Wohnzimmer“": the dot plus one line of text that says the same. */
export function StatusLine({ state, children }: { state: StatusState; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-[calc(var(--uwu-text-meta)+0.5px)]" data-state={state}>
      <StatusDot state={state} />
      <span className={clsx(state === "error" && "text-warning-ink", state === "danger" && "text-danger-ink")}>
        {children}
      </span>
    </p>
  );
}

/**
 * A state at a glance: dot and one word in a pill („Bereit“, „Verbindet“), the whole sentence as
 * tooltip and for screen readers. Next to a title or in a header; StatusLine says it in full.
 */
export function StatusPill({
  state,
  label,
  title,
  className,
}: {
  state: StatusState;
  label: ReactNode;
  /** The full sentence, e.g. „AirPlay ist bereit, 2 Geräte gefunden“. */
  title?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      title={title}
      aria-label={title}
      data-state={state}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-0.5 text-caption font-semibold ring-1 ring-line ring-inset",
        state === "error" && "text-warning-ink",
        state === "danger" && "text-danger-ink",
        className,
      )}
    >
      <StatusDot state={state} />
      {label}
    </span>
  );
}
