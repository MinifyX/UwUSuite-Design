import { clsx } from "clsx";
import { Check } from "lucide-react";
import type { KeyboardEvent } from "react";
import { ACCENT_LABELS, ACCENTS, type Accent } from "../lib/appearance.js";

export interface AccentPickerProps {
  value: Accent;
  onChange: (value: Accent) => void;
  /** Name of the group for screen readers. */
  label?: string;
  className?: string;
}

/**
 * Darstellung → Akzentfarbe: one round swatch per preset, a radio group. Pass the result to
 * useAppearance({ …, accent }). Each swatch shows its preset's solid colour in the current theme
 * (--uwu-accent-preview-*), so the picker looks right before and after the change.
 */
export function AccentPicker({ value, onChange, label = "Akzentfarbe", className }: AccentPickerProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    if (!forward && event.key !== "ArrowLeft" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const index = (ACCENTS.indexOf(value) + (forward ? 1 : ACCENTS.length - 1)) % ACCENTS.length;
    onChange(ACCENTS[index]!);
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[index]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className={clsx("flex gap-2", className)}>
      {ACCENTS.map((accent) => {
        const checked = accent === value;
        return (
          <button
            key={accent}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={ACCENT_LABELS[accent]}
            title={ACCENT_LABELS[accent]}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(accent)}
            style={{ backgroundColor: `var(--uwu-accent-preview-${accent})` }}
            className={clsx(
              // 32 px to the eye, 44 px to the finger on a phone (the same invisible margin as Segmented).
              "relative grid size-8 place-items-center rounded-full ring-offset-2 ring-offset-surface transition-shadow duration-150",
              "before:absolute before:-inset-1.5 before:content-[''] phone:before:-inset-[6px]",
              checked ? "ring-2 ring-ink" : "ring-1 ring-line",
            )}
          >
            {checked && <Check aria-hidden size={16} strokeWidth={3} className="text-[var(--uwu-on-accent-preview)]" />}
          </button>
        );
      })}
    </div>
  );
}
