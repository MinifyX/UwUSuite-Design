import { clsx } from "clsx";
import type { KeyboardEvent, ReactNode } from "react";

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: ReactNode;
  /** This one choice can't be picked right now (the others still can). */
  disabled?: boolean;
}

export interface SegmentedProps<T extends string | number> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  /** Name of the group for screen readers. */
  label: string;
  /** Id of a hint or an error that describes the group (e.g. Field's `describedBy`). */
  describedBy?: string;
  /** The whole control is greyed out and can't be changed, e.g. while a request runs. */
  disabled?: boolean;
  /** `large`: full width, 44 px rows and body-size labels, for a tab's sub-areas above the phone tab bar. */
  size?: "default" | "large";
  className?: string;
}

/** Two to four choices of which exactly one is on, e.g. System · Hell · Dunkel, or 30 · 60 fps. */
export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
  describedBy,
  disabled = false,
  size = "default",
  className,
}: SegmentedProps<T>) {
  const usable = (option: SegmentedOption<T>) => !disabled && !option.disabled;
  // The tab stop is the chosen option; if that one is disabled, the first usable one.
  const chosen = options.find((option) => option.value === value);
  const tabStop = chosen && usable(chosen) ? chosen : options.find(usable);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Up and down too, like every radio group (WAI-ARIA APG).
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    if (!forward && event.key !== "ArrowLeft" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (disabled) return;
    const step = forward ? 1 : -1;
    const start = Math.max(
      options.findIndex((option) => option.value === value),
      0,
    );
    // Skip disabled options; stop after one round if none is usable.
    for (let i = 1; i <= options.length; i++) {
      const index = (start + step * i + options.length * i) % options.length;
      const next = options[index];
      if (!next || !usable(next)) continue;
      if (next.value !== value) onChange(next.value);
      event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[index]?.focus();
      return;
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      className={clsx(
        // The ring keeps the track visible on a canvas page, where bg-canvas alone disappears.
        "rounded-full bg-canvas p-1 ring-1 ring-line ring-inset",
        size === "large" ? "flex w-full" : "inline-flex self-start",
        disabled && "opacity-55",
        className,
      )}
    >
      {options.map((option) => {
        const checked = value === option.value;
        const off = !usable(option);
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={off}
            tabIndex={option === tabStop ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={clsx(
              "relative grow rounded-full font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed",
              size === "large"
                ? "h-11 min-w-0 basis-0 px-3 text-body"
                : // 44 px tall to the finger on a phone, 32 px to the eye.
                  "h-8 px-4 text-meta phone:after:absolute phone:after:inset-x-0 phone:after:-inset-y-1.5",
              checked
                ? // High contrast: canvas and surface are the same colour, so the choice also gets a
                  // shape (an ink outline, 7:1 or more) and doesn't depend on colour alone.
                  "bg-surface text-accent-ink shadow-sm contrast-high:outline-2 contrast-high:-outline-offset-2 contrast-high:outline-ink"
                : "text-muted enabled:hover:text-ink",
              // A single disabled option fades unless it is the chosen one (e.g. PresetBar's
              // read-only "Eigene"); a disabled group already fades as a whole.
              off && !disabled && !checked && "opacity-55",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
