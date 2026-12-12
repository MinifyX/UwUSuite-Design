import { clsx } from "clsx";
import { useState, type ReactNode } from "react";
import { ICONS } from "../icons/vocabulary.js";
import { Icon } from "../icons/Icon.js";
import { useLabels } from "../lib/labels.js";
import { Button } from "./Button.js";

/**
 * The OpenSSH randomart ("drunken bishop") of a fingerprint: 17 × 9 cells, S where the walk
 * starts, E where it ends. Two keys that differ look different at a glance; it is never Nyu, so a
 * changed key never looks cute.
 */
export function randomart(bytes: Uint8Array | number[]): string[] {
  const W = 17;
  const H = 9;
  const symbols = " .o+=*BOX@%&#/^SE";
  const top = symbols.length - 1; // 16 = E
  const field = Array.from({ length: W }, () => Array<number>(H).fill(0));
  let x = (W - 1) / 2;
  let y = (H - 1) / 2;
  for (const byte of bytes) {
    let input = byte;
    for (let step = 0; step < 4; step++) {
      x = Math.max(0, Math.min(W - 1, x + (input & 1 ? 1 : -1)));
      y = Math.max(0, Math.min(H - 1, y + (input & 2 ? 1 : -1)));
      if (field[x]![y]! < top - 2) field[x]![y]!++;
      input >>= 2;
    }
  }
  field[(W - 1) / 2]![(H - 1) / 2] = top - 1;
  field[x]![y] = top;
  return Array.from({ length: H }, (_, row) =>
    Array.from({ length: W }, (_, col) => symbols[Math.min(field[col]![row]!, top)]).join(""),
  );
}

/** Bytes of a hex fingerprint ("ab:cd…" or "abcd…"); empty if it is not hex. */
export function hexBytes(hex: string): number[] {
  const clean = hex.replace(/[\s:]/g, "");
  if (!/^(?:[\da-f]{2})+$/i.test(clean)) return [];
  return clean.match(/../g)!.map((pair) => parseInt(pair, 16));
}

export type FingerprintState = "unknown" | "confirmed" | "changed";

export interface FingerprintProps {
  /** The fingerprint as shown elsewhere (hex or SSH's base64 "SHA256:…"); shown in groups of four. */
  value: string;
  /** The bytes the randomart is drawn from. Default: `value` read as hex. */
  bytes?: Uint8Array | number[];
  /** A randomart the tool already printed (ssh-keygen -lv), instead of drawing one. */
  art?: string[];
  /** The same fingerprint as words, shown on request (the app picks the word list). */
  words?: string[];
  /** Above the art, e.g. "ED25519 256" or "SHA256". */
  caption?: ReactNode;
  /**
   * `unknown`: compare it (neutral). `confirmed`: matched before. `changed`: not the key seen
   * before; a danger banner says so, and the caller turns its connect button into a secondary one.
   */
  state?: FingerprintState;
  className?: string;
}

/** A fingerprint to compare: text in groups of four, its randomart and, on request, words. */
export function Fingerprint({ value, bytes, art, words, caption, state = "unknown", className }: FingerprintProps) {
  const labels = useLabels();
  const [showWords, setShowWords] = useState(false);
  const lines = art ?? randomart(bytes ?? hexBytes(value));
  const groups = value.replace(/[\s:]/g, "").match(/.{1,4}/g) ?? [];
  return (
    <div
      data-state={state}
      className={clsx(
        "flex flex-col gap-3 rounded-card border p-4",
        state === "changed" ? "border-danger bg-danger-tint" : "border-line bg-surface",
        className,
      )}
    >
      {state === "changed" && (
        <p role="alert" className="flex items-start gap-2 font-semibold text-danger-ink">
          <Icon icon={ICONS.warning} className="mt-0.5" />
          {labels.fingerprintChanged}
        </p>
      )}
      {state === "confirmed" && (
        <p className="flex items-center gap-2 text-meta font-semibold text-success-ink">
          <Icon icon={ICONS.securityCheck} />
          {labels.fingerprintConfirmed}
        </p>
      )}
      <div className="flex flex-wrap items-start gap-4">
        {lines.length > 0 && (
          <figure className="m-0 flex flex-col items-center gap-1">
            {caption && <figcaption className="text-caption text-muted">{caption}</figcaption>}
            <pre
              aria-hidden
              className="m-0 rounded-small border border-line bg-canvas px-2 py-1 font-mono text-caption leading-[1.15] text-ink"
            >
              {lines.join("\n")}
            </pre>
          </figure>
        )}
        <div className="flex min-w-0 flex-auto flex-col gap-2">
          <p className="font-mono text-meta break-all">
            {groups.map((group, index) => (
              <span key={index} className="me-[0.6ch] inline-block">
                {group}
              </span>
            ))}
          </p>
          {words && words.length > 0 && (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="self-start"
                onClick={() => setShowWords(!showWords)}
                aria-expanded={showWords}
              >
                {showWords ? labels.fingerprintHideWords : labels.fingerprintShowWords}
              </Button>
              {showWords && <p className="text-meta">{words.join(" · ")}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
