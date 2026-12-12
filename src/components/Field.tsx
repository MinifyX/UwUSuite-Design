import { clsx } from "clsx";
import { ChevronDown } from "lucide-react";
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

export interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Gets the id the control must use, so the label points at it. */
  children: (id: string, describedBy: string | undefined) => ReactNode;
  className?: string;
}

/** What the enclosing Field tells its controls, so callers need not pass `describedBy` by hand. */
const FieldContext = createContext<{ "aria-describedby"?: string; "aria-invalid"?: true }>({});

/** The Field's note and error state; the control's own props win. */
export function useFieldAria(props: {
  "aria-describedby"?: string;
  "aria-invalid"?: InputHTMLAttributes<HTMLElement>["aria-invalid"];
}) {
  const field = useContext(FieldContext);
  return {
    "aria-describedby": props["aria-describedby"] ?? field["aria-describedby"],
    "aria-invalid": props["aria-invalid"] ?? field["aria-invalid"],
  };
}

/** Label above, control, then either the error or the hint. */
export function Field({ label, hint, error, children, className }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const describedBy = error || hint ? noteId : undefined;
  return (
    <FieldContext.Provider value={{ "aria-describedby": describedBy, "aria-invalid": error ? true : undefined }}>
      <div className={clsx("flex flex-col gap-1.5", className)}>
        <label htmlFor={id} className="text-meta font-semibold text-muted">
          {label}
        </label>
        {children(id, describedBy)}
        {error ? (
          <p id={noteId} role="alert" className="text-meta text-danger-ink">
            {error}
          </p>
        ) : (
          hint && (
            <p id={noteId} className="text-caption text-muted">
              {hint}
            </p>
          )
        )}
      </div>
    </FieldContext.Provider>
  );
}

export const CONTROL_CLASS =
  "h-11 w-full rounded-control border border-control bg-surface px-3.5 text-body text-ink placeholder:text-muted transition-shadow focus:border-accent focus:shadow-focus focus:outline-hidden aria-invalid:border-danger disabled:opacity-55";

/**
 * The control classes for a field with the caller's classes: without tailwind-merge, `w-full` in
 * CONTROL_CLASS would beat a width the caller gives (`w-24`, `size-10`), so it is left out then.
 * A width only from a breakpoint on (`sm:w-40`) keeps `w-full` below it.
 */
export function controlClass(className?: string, ...extra: string[]): string {
  const ownWidth = /(^|\s)!?(w|size)-/.test(className ?? "");
  return clsx(
    ownWidth ? CONTROL_CLASS.replace(/(^|\s)w-full(?=\s|$)/, "$1").trim() : CONTROL_CLASS,
    ...extra,
    className,
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function TextInput(
  { className, ...rest },
  ref,
) {
  const aria = useFieldAria(rest);
  return <input ref={ref} className={controlClass(className)} {...rest} {...aria} />;
});

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextArea(
  { className, ...rest },
  ref,
) {
  const aria = useFieldAria(rest);
  return <textarea ref={ref} className={controlClass(className, "h-auto min-h-24 py-2.5")} {...rest} {...aria} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, ...rest },
  ref,
) {
  const aria = useFieldAria(rest);
  return (
    <span className={clsx("relative block", className)}>
      <select ref={ref} className={clsx(CONTROL_CLASS, "appearance-none pr-10")} {...rest} {...aria}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted"
        strokeWidth={1.8}
        aria-hidden
      />
    </span>
  );
});
