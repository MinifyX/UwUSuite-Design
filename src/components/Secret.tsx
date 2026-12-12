import { clsx } from "clsx";
import { forwardRef, useEffect, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { ICONS } from "../icons/vocabulary.js";
import { useLabels } from "../lib/labels.js";
import { IconButton } from "./Button.js";
import { controlClass, useFieldAria } from "./Field.js";
import { ProgressBar } from "./ProgressBar.js";

/**
 * Secrets (docs/v2/security-patterns.md): typing one (PasswordInput) and showing a stored one
 * (SecretField). Both come from UwULock, so every app handles passwords and keys the same way.
 */

export type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

/**
 * A password field with an eye to show what was typed and a note while Caps Lock is on. Inside
 * a Field it takes the Field's id and note like TextInput.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { className, onKeyDown, onKeyUp, onBlur, ...rest },
  ref,
) {
  const labels = useLabels();
  const aria = useFieldAria(rest);
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const capsId = `${rest.id ?? "password"}-caps`;
  const check = (event: KeyboardEvent<HTMLInputElement>) => setCaps(event.getModifierState?.("CapsLock") ?? false);
  return (
    <div className={clsx("flex flex-col gap-1", className)}>
      <div className="relative">
        <input
          ref={ref}
          type={shown ? "text" : "password"}
          autoComplete="current-password"
          spellCheck={false}
          autoCapitalize="off"
          {...rest}
          {...aria}
          aria-describedby={clsx(aria["aria-describedby"], caps && capsId) || undefined}
          onKeyDown={(event) => {
            check(event);
            onKeyDown?.(event);
          }}
          onKeyUp={(event) => {
            check(event);
            onKeyUp?.(event);
          }}
          onBlur={(event) => {
            setCaps(false);
            onBlur?.(event);
          }}
          className={controlClass(undefined, "pr-12")}
        />
        <IconButton
          icon={shown ? ICONS.hide : ICONS.show}
          label={shown ? labels.hideSecret : labels.showSecret}
          active={shown}
          size="sm"
          onClick={() => setShown(!shown)}
          className="absolute top-1/2 right-1.5 -translate-y-1/2"
        />
      </div>
      {caps && (
        <p id={capsId} role="status" className="text-caption text-warning-ink">
          {labels.capsLock}
        </p>
      )}
    </div>
  );
});

/** Splits a secret into letters, digits and symbols, so look-alikes (0/O, 1/l/I) can be told apart. */
export function charClasses(text: string): { kind: "letter" | "digit" | "symbol"; text: string }[] {
  const runs: { kind: "letter" | "digit" | "symbol"; text: string }[] = [];
  for (const char of text) {
    const kind = /\d/.test(char) ? "digit" : /\p{L}/u.test(char) ? "letter" : "symbol";
    const last = runs[runs.length - 1];
    if (last && last.kind === kind) last.text += char;
    else runs.push({ kind, text: char });
  }
  return runs;
}

const KIND_CLASS = { letter: undefined, digit: "text-accent-ink", symbol: "text-avatar-amber-ink" } as const;

/** A secret in mono type, in groups of four, digits and symbols coloured apart. Copying it copies it whole. */
export function SecretText({ text, className }: { text: string; className?: string }) {
  const chars = [...text];
  return (
    <span className={clsx("font-mono break-all", className)}>
      {chars.map((char, index) => {
        const kind = charClasses(char)[0]!.kind;
        // The gap is a margin, not a space, so a copied selection has none.
        return (
          <span
            key={index}
            className={clsx(KIND_CLASS[kind], index % 4 === 3 && index < chars.length - 1 && "me-[0.6ch]")}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}

export interface SecretFieldProps {
  /** The stored secret. */
  value: string;
  /** What it is, for screen readers and the buttons: „Passwort“, „Wiederherstellungsschlüssel“. */
  label: string;
  /** How long „Anzeigen“ shows it before it hides again. */
  revealSeconds?: number;
  /** After how long a copy is cleared from the clipboard (if it still holds the same value). */
  clearSeconds?: number;
  /**
   * The clipboard. Default the browser's; a Tauri app passes its plugin. Without `read` a copy is
   * never cleared, rather than wiping something else the user copied since.
   */
  clipboard?: { write: (text: string) => Promise<void>; read?: () => Promise<string> };
  /** After a copy, with the message to show in a toast: „Kopiert. Wird in 30 s gelöscht.“ */
  onCopied?: (message: string) => void;
  className?: string;
}

const BROWSER_CLIPBOARD = {
  write: (text: string) => navigator.clipboard.writeText(text),
  read: () => navigator.clipboard.readText(),
};

/**
 * A stored secret: hidden as twelve dots whatever its length, shown for a while on request, and
 * copied with a clear after a while. Screen readers hear „verdeckt“, never the value, while hidden.
 */
export function SecretField({
  value,
  label,
  revealSeconds = 30,
  clearSeconds = 30,
  clipboard = BROWSER_CLIPBOARD,
  onCopied,
  className,
}: SecretFieldProps) {
  const labels = useLabels();
  const [left, setLeft] = useState(0);
  const shown = left > 0;
  useEffect(() => {
    if (!shown) return;
    const timer = window.setInterval(() => setLeft((now) => Math.max(0, now - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [shown]);
  // A pending clear survives a re-render but not the field itself.
  const clearTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(clearTimer.current), []);

  const copy = async () => {
    await clipboard.write(value);
    onCopied?.(labels.copiedClears.replace("{seconds}", String(clearSeconds)));
    window.clearTimeout(clearTimer.current);
    if (!clipboard.read) return;
    const read = clipboard.read;
    clearTimer.current = window.setTimeout(async () => {
      try {
        if ((await read()) === value) await clipboard.write("");
      } catch {
        // Not allowed to read: leave the clipboard alone.
      }
    }, clearSeconds * 1000);
  };

  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      <div className="flex min-h-10 items-center gap-1 rounded-control bg-canvas py-1 pr-1 pl-3 ring-1 ring-line ring-inset">
        <span className="min-w-0 flex-auto text-body">
          {shown ? (
            <SecretText text={value} />
          ) : (
            <>
              <span aria-hidden className="font-mono tracking-[0.2em] text-muted">
                ••••••••••••
              </span>
              <span className="sr-only">{`${label}, ${labels.hiddenSecret}`}</span>
            </>
          )}
        </span>
        <IconButton
          icon={shown ? ICONS.hide : ICONS.show}
          label={shown ? labels.hideSecret : labels.showSecret}
          active={shown}
          size="sm"
          onClick={() => setLeft(shown ? 0 : revealSeconds)}
        />
        <IconButton icon={ICONS.copy} label={labels.copySecret} size="sm" onClick={() => void copy()} />
      </div>
      {shown && <ProgressBar share={left / revealSeconds} kind="usage" className="opacity-70" />}
    </div>
  );
}
