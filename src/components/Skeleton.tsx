import { clsx } from "clsx";

export interface SkeletonProps {
  /** Text lines to draw; the last one is shorter, like a paragraph. Ignored with `className` shapes. */
  lines?: number;
  /** Own shape instead of lines, e.g. `"size-10 rounded-full"` for an avatar or `"h-32 rounded-2xl"`. */
  className?: string;
}

/**
 * A placeholder in the shape of the content that is loading. Use it for lists and cards whose
 * shape is known; a spinner for anything else. Show it through `useDelayedVisible`, and put
 * `aria-busy` on the container: the skeleton itself is hidden from screen readers.
 */
export function Skeleton({ lines = 1, className }: SkeletonProps) {
  if (className) return <span aria-hidden className={clsx("uwu-skeleton", className)} />;
  return (
    <span aria-hidden className="flex flex-col gap-2">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className={clsx("uwu-skeleton h-[0.9em]", i === lines - 1 && lines > 1 ? "w-3/5" : "w-full")} />
      ))}
    </span>
  );
}
