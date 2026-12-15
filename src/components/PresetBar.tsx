import { clsx } from "clsx";
import { useId, type ReactNode } from "react";
import { Segmented } from "./Segmented.js";

/** The three presets a person can pick; `custom` is what the settings are when they match none. */
export type Preset = "off" | "balanced" | "on";
export type PresetState = Preset | "custom";

const LABELS: Record<PresetState, string> = {
  off: "Alles aus",
  balanced: "Ausgewogen",
  on: "Alles an",
  custom: "Eigene",
};

export interface PresetBarProps {
  /** The preset the current settings match, or `custom`. The app (or server) works this out. */
  value: PresetState;
  /** Called with the picked preset; the app then writes all of its settings at once. */
  onChange: (preset: Preset) => void;
  /** Name of the group for screen readers, e.g. "Voreinstellung für Kontakte". */
  label: string;
  /** Own names, e.g. for the global presets: `{ off: "Ruhig" }`. */
  labels?: Partial<Record<PresetState, string>>;
  /** One line per state that says what it does; the one for `value` shows below the bar. */
  descriptions?: Partial<Record<PresetState, ReactNode>>;
  /** Fill the width with narrower segments (always on on phones). */
  fill?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Presets over a group of settings: Alles aus · Ausgewogen · Alles an, plus "Eigene", which can't be
 * picked and only lights up when the settings were changed one by one. The line below says what
 * the current state does.
 */
export function PresetBar({
  value,
  onChange,
  label,
  labels,
  descriptions,
  fill = false,
  disabled,
  className,
}: PresetBarProps) {
  const hintId = useId();
  const name = (state: PresetState) => labels?.[state] ?? LABELS[state];
  const hint = descriptions?.[value];
  return (
    <div className={clsx("flex flex-col gap-1.5", fill && "w-full", className)}>
      <Segmented<PresetState>
        label={label}
        value={value}
        onChange={(next) => next !== "custom" && onChange(next)}
        describedBy={hint ? hintId : undefined}
        disabled={disabled}
        // Four segments don't fit a phone at the usual padding: there it always fills the width.
        className={clsx(fill ? "flex w-full *:px-2" : "max-w-full phone:flex phone:w-full phone:*:px-2")}
        options={[
          { value: "off", label: name("off") },
          { value: "balanced", label: name("balanced") },
          { value: "on", label: name("on") },
          // Read-only: shown and announced as chosen, never a target.
          { value: "custom", label: name("custom"), disabled: true },
        ]}
      />
      {hint && (
        <p id={hintId} className="px-1 text-meta text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
