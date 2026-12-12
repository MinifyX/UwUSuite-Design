import { clsx } from "clsx";
import { useId, useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

export interface Tab<T extends string> {
  id: T;
  label: ReactNode;
  /** Something next to the label, like a count in a Badge. */
  extra?: ReactNode;
  disabled?: boolean;
  /**
   * The tab is a page with its own address. With an `href` on the tabs they become links in a
   * `<nav>` (the picked one `aria-current="page"`): they open in a new tab and copy as a URL, and
   * a plain click calls `onChange`, where the app's router navigates. Give all tabs one, or none.
   */
  href?: string;
}

export interface TabsProps<T extends string> {
  /** The tab list's name for screen readers. */
  label: string;
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (id: T) => void;
  /** `line` for the parts of a page (under a heading), `segmented` for the views of a list. */
  variant?: "line" | "segmented";
  /** Ties the tabs to their panels; the same prefix goes to `TabPanel`. Without it, no panels. */
  idPrefix?: string;
  className?: string;
}

/**
 * Tabs: the arrow keys, Home and End move between them and pick one; only the picked tab is in
 * the Tab order. Each tab carries `data-tab={id}`. They stay on one line and scroll sideways where
 * there is no room (fading at the edges), and the picked one scrolls into view. From UwULock-Server.
 */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  variant = "line",
  idPrefix,
  className,
}: TabsProps<T>) {
  const list = useRef<HTMLDivElement>(null);
  const enabled = tabs.filter((tab) => !tab.disabled);
  // The tab stop is the picked tab; if that one is missing or disabled, the first usable one.
  const tabStop = enabled.find((tab) => tab.id === value) ?? enabled[0];
  const segmented = variant === "segmented";
  const links = tabs.some((tab) => tab.href !== undefined);

  // The picked tab scrolls into view, e.g. the seventh of eight after a reload on a phone. Only the
  // row scrolls: scrollIntoView would move the page too.
  useLayoutEffect(() => {
    const row = list.current;
    const tab = row?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(value)}"]`);
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const start = tab.offsetLeft - row.offsetLeft;
    if (start < row.scrollLeft || start + tab.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollLeft = start - (row.clientWidth - tab.offsetWidth) / 2;
  }, [value]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || enabled.length === 0) return;
    const index = enabled.findIndex((tab) => tab.id === value);
    const next =
      event.key === "ArrowRight"
        ? enabled[(index + 1) % enabled.length]
        : event.key === "ArrowLeft"
          ? enabled[(index - 1 + enabled.length) % enabled.length]
          : event.key === "Home"
            ? enabled[0]
            : event.key === "End"
              ? enabled[enabled.length - 1]
              : undefined;
    if (!next) return;
    event.preventDefault();
    if (next.id !== value) onChange(next.id);
    list.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(next.id)}"]`)?.focus();
  };

  const Row = links ? "nav" : "div";
  return (
    <Row
      ref={list}
      role={links ? undefined : "tablist"}
      aria-label={label}
      onKeyDown={links ? undefined : onKeyDown}
      className={clsx(
        "uwu-scroller",
        segmented
          ? "self-start rounded-full bg-canvas p-1 ring-1 ring-line ring-inset"
          : "gap-1 border-b border-hairline",
        className,
      )}
    >
      {tabs.map((tab) => {
        const selected = tab.id === value;
        const look = clsx(
          "inline-flex shrink-0 items-center gap-1.5 text-meta font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-55",
          segmented
            ? [
                "h-8 rounded-full px-4",
                selected
                  ? // As in Segmented: in high contrast the choice also gets an ink outline.
                    "bg-surface text-accent-ink shadow-sm contrast-high:outline-2 contrast-high:-outline-offset-2 contrast-high:outline-ink"
                  : "text-muted not-disabled:hover:text-ink",
              ]
            : [
                // The underline sits on the list's hairline, so the picked tab has a shape, not only a colour.
                "-mb-px h-9 rounded-t-small border-b-2 px-3",
                selected
                  ? "border-accent-solid text-accent-ink"
                  : "border-transparent text-muted not-disabled:hover:bg-elevated not-disabled:hover:text-ink",
              ],
        );
        if (links)
          return (
            <a
              key={tab.id}
              href={tab.disabled ? undefined : tab.href}
              data-tab={tab.id}
              aria-current={selected ? "page" : undefined}
              aria-disabled={tab.disabled || undefined}
              onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                // New tab, new window, download: the browser's. A plain click: the app's router.
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (!tab.disabled) onChange(tab.id);
              }}
              className={clsx(look, tab.disabled && "cursor-not-allowed opacity-55")}
            >
              {tab.label}
              {tab.extra}
            </a>
          );
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            data-tab={tab.id}
            id={idPrefix ? `${idPrefix}-tab-${tab.id}` : undefined}
            aria-controls={idPrefix ? `${idPrefix}-panel-${tab.id}` : undefined}
            aria-selected={selected}
            tabIndex={tab === tabStop ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={look}
          >
            {tab.label}
            {tab.extra}
          </button>
        );
      })}
    </Row>
  );
}

export interface TabPanelProps {
  /** The `idPrefix` given to `Tabs`. */
  idPrefix: string;
  /** The id of the tab this panel belongs to. */
  tab: string;
  children: ReactNode;
  className?: string;
}

/** The content of the picked tab, named by its tab. */
export function TabPanel({ idPrefix, tab, children, className }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={`${idPrefix}-panel-${tab}`}
      aria-labelledby={`${idPrefix}-tab-${tab}`}
      tabIndex={0}
      className={className}
    >
      {children}
    </div>
  );
}

/** A prefix for `Tabs` and `TabPanel`, unique on the page and safe in an id selector. */
export function useTabsId(): string {
  return useId().replace(/[^\w-]/g, "");
}
