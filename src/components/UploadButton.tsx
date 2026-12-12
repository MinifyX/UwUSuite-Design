import { clsx } from "clsx";
import { Check, CircleAlert, Upload } from "lucide-react";
import { useLayoutEffect, useRef, useState, type DragEvent } from "react";
import { Icon } from "../icons/Icon.js";
import { useLabels } from "../lib/labels.js";

export type UploadStatus = "idle" | "uploading" | "done" | "error";

export interface UploadButtonProps {
  /** Gets the files the person dropped or picked. The upload itself is the app's job. */
  onFiles: (files: File[]) => void;
  /** Where the upload stands; the app moves it along. Default "idle". */
  status?: UploadStatus;
  /** 0…1 while uploading. Leave it out while the size is still unknown. */
  progress?: number;
  /** The file being uploaded, shown and announced while uploading and when done. */
  fileName?: string;
  /** Replaces the idle text, e.g. "Anhang ablegen". */
  label?: string;
  /** Shown in the error state; clicking picks a file again. */
  error?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * A pill that takes files by drop or by click: it swells while a file hovers, fills while the
 * file goes up and turns into the accent colour with a check when it is done. docs/components.md
 */
export function UploadButton({
  onFiles,
  status = "idle",
  progress,
  fileName,
  label,
  error,
  accept,
  multiple,
  disabled,
  className,
}: UploadButtonProps) {
  const t = useLabels();
  const input = useRef<HTMLInputElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const depth = useRef(0); // dragenter/dragleave also fire for the pill's children
  const [over, setOver] = useState(false);
  const busy = status === "uploading";
  const known = busy && progress !== undefined && Number.isFinite(progress);
  const share = known ? Math.min(1, Math.max(0, progress)) : busy ? 1 : 0;
  const percent = Math.round(share * 100);

  // CSP: the width goes through CSSOM like ProgressBar; reading the layout first lets it grow from 0.
  useLayoutEffect(() => {
    fill.current?.getBoundingClientRect();
    fill.current?.style.setProperty("width", `${share * 100}%`);
  }, [share]);

  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };
  const blocked = disabled || busy;
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes("Files");
  const drag = {
    onDragEnter(e: DragEvent) {
      if (blocked || !hasFiles(e)) return;
      e.preventDefault();
      depth.current += 1;
      setOver(true);
    },
    onDragOver(e: DragEvent) {
      if (blocked || !hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave() {
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setOver(false);
    },
    onDrop(e: DragEvent) {
      e.preventDefault();
      depth.current = 0;
      setOver(false);
      if (!blocked) take(e.dataTransfer.files);
    },
  };

  const text =
    status === "uploading"
      ? fileName
      : status === "done"
        ? t.uploadDone
        : status === "error"
          ? (error ?? t.uploadFailed)
          : over
            ? t.uploadRelease
            : (label ?? t.uploadIdle);
  const announce =
    status === "uploading"
      ? t.uploadStarted.replace("{name}", fileName ?? "")
      : status === "done"
        ? `${fileName ? `${fileName}: ` : ""}${t.uploadDone}`
        : status === "error"
          ? (error ?? t.uploadFailed)
          : "";

  return (
    <span className={clsx("inline-flex max-w-full", className)}>
      <button
        type="button"
        data-status={status}
        data-over={over || undefined}
        aria-disabled={busy || undefined}
        disabled={disabled}
        onClick={() => !busy && input.current?.click()}
        {...drag}
        className={clsx(
          "uwu-upload relative isolate inline-flex h-12 max-w-full min-w-56 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border px-6 font-semibold",
          "focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-55",
          "phone:h-auto phone:min-h-12 phone:min-w-0",
          "motion-safe:transition-[background,border-color,color,scale] motion-safe:duration-(--uwu-duration-base) motion-safe:ease-(--uwu-ease-pop)",
          status === "done"
            ? "border-transparent bg-accent-solid text-on-accent shadow-primary"
            : status === "error"
              ? "border-danger bg-danger-tint text-danger-ink"
              : busy
                ? "cursor-progress border-line bg-surface text-ink"
                : over
                  ? "scale-105 border-accent-solid bg-accent-tint text-accent-ink"
                  : "border-dashed border-line bg-surface text-ink hover:border-faint hover:bg-elevated",
        )}
      >
        <span
          ref={fill}
          aria-hidden
          className={clsx(
            "absolute inset-y-0 left-0 -z-10 w-0 bg-accent-tint",
            !busy && "hidden",
            known
              ? "motion-safe:transition-[width] motion-safe:duration-(--uwu-duration-count) motion-safe:ease-(--uwu-ease-out)"
              : "motion-safe:animate-pulse-soft",
          )}
        />
        {/* keyed so the done check pops in every time */}
        <span key={status} className={clsx("inline-flex", status === "done" && "uwu-upload-check")}>
          <Icon
            icon={status === "done" ? Check : status === "error" ? CircleAlert : Upload}
            strokeWidth={2.2}
            className={clsx(over && "motion-safe:animate-bounce")}
          />
        </span>
        <span className="min-w-0 truncate">{text}</span>
        {known && <span className="shrink-0 tabular-nums">{`${percent}\u00a0%`}</span>}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        tabIndex={-1}
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          take(e.currentTarget.files);
          e.currentTarget.value = ""; // the same file again fires change again
        }}
      />
      {busy && (
        <progress
          className="sr-only"
          aria-label={fileName ?? t.uploadIdle}
          max={100}
          value={known ? percent : undefined}
        />
      )}
      <span className="sr-only" role="status">
        {announce}
      </span>
    </span>
  );
}
