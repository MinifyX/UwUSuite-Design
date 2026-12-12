import { clsx } from "clsx";
import type { LucideIcon } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Icon } from "../icons/Icon.js";
import { useLabels } from "../lib/labels.js";

export interface MenuItem {
  label: ReactNode;
  onSelect: () => void;
  icon?: LucideIcon;
  /** Deletes or throws away something. */
  danger?: boolean;
  disabled?: boolean;
  /** An on/off choice: draws a tick when true and becomes a menuitemcheckbox. */
  checked?: boolean;
  /** The key that does the same, e.g. shortcutText("mod+c"); shown on the right. */
  shortcut?: string;
}

/** A line of explanation between the items, not selectable (e.g. why an item is disabled). */
export interface MenuNote {
  note: ReactNode;
}

/** A labelled section: the items after it, up to the next heading, belong to it. */
export interface MenuHeading {
  heading: ReactNode;
}

export type MenuEntry = MenuItem | MenuHeading | MenuNote | "separator";

/**
 * Where the engine has popovers, the open menu goes into the top layer: no ancestor's stacking
 * context (a transform, `isolation`) or `overflow: hidden` (a composer) can cover or cut it. It
 * stays in its place in the DOM, so focus order, events and a modal dialog around it still work.
 * Without popovers it is a fixed element with the menu z-index, as before.
 */
const ITEM = "[role^=menuitem]:not(:disabled)";

const TOP_LAYER = typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

interface MenuSection {
  heading?: ReactNode;
  entries: (MenuItem | MenuNote | "separator")[];
}

/** Splits the entries at their headings; what comes before the first heading has none. */
function sections(items: MenuEntry[]): MenuSection[] {
  const result: MenuSection[] = [{ entries: [] }];
  for (const item of items) {
    if (item !== "separator" && "heading" in item) result.push({ heading: item.heading, entries: [] });
    else result[result.length - 1]!.entries.push(item);
  }
  return result.filter((section) => section.heading !== undefined || section.entries.length > 0);
}

export interface MenuProps {
  /** Renders the button that opens the menu; spread the props onto it. Leave out for a context menu. */
  trigger?: (props: {
    open: boolean;
    toggle: () => void;
    "aria-haspopup": "menu";
    "aria-expanded": boolean;
    "aria-controls": string;
  }) => ReactNode;
  /** Items, `"separator"` lines and `{ heading }` entries that start a labelled section. */
  items: MenuEntry[];
  align?: "start" | "end";
  /** Opens upwards, e.g. from a toolbar at the bottom. */
  side?: "below" | "above";
  className?: string;
  /** Opens and closes it from outside too, e.g. from a right-click on the row it belongs to. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Opens at this point in the window instead of at the trigger: a context menu at the pointer
   * (`{ x: event.clientX, y: event.clientY }`), together with `open`. It still stays inside the
   * window, and closing gives focus back to what had it before.
   */
  at?: { x: number; y: number };
  /** The menu's accessible name, e.g. "Aktionen für diese Mail". Defaults to the labels' `actions`. */
  label?: string;
}

/**
 * A small popup list of actions. Closes on selection, Escape, clicks outside and scrolling. Long
 * menus scroll (at most 520 px or three quarters of the window high); the menu always stays inside
 * the window, also from a narrow, scrolling sidebar.
 */
export function Menu({
  trigger,
  items,
  align = "start",
  side = "below",
  className,
  open: controlled,
  onOpenChange,
  at,
  label,
}: MenuProps) {
  const labels = useLabels();
  const [uncontrolled, setUncontrolled] = useState(false);
  const open = controlled ?? uncontrolled;
  const setOpen = (value: boolean) => {
    setUncontrolled(value);
    onOpenChange?.(value);
  };
  // The listeners below must always close through the latest callback without re-subscribing.
  const closeRef = useRef(() => {});
  useLayoutEffect(() => {
    closeRef.current = () => setOpen(false);
  });
  /** Closes and puts focus back on the button that opened it, instead of losing it to <body>. */
  const closeToTrigger = () => {
    (root.current?.querySelector<HTMLElement>("[aria-haspopup]") ?? before.current)?.focus();
    closeRef.current();
  };
  // What had focus when it opened: a context menu has no button to go back to.
  const before = useRef<HTMLElement | null>(null);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    if (!list.current?.contains(document.activeElement)) before.current = document.activeElement as HTMLElement | null;
    list.current?.querySelector<HTMLButtonElement>(ITEM)?.focus();
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) closeRef.current();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Only the menu closes, not the dialog behind it.
      event.stopPropagation();
      closeToTrigger();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  // The menu is fixed to the window, so a scrolling sidebar or card list does not cut it off, and
  // it stays inside the window: it opens to the other side where its own has no room and moves
  // sideways off the window's edge. CSS anchor positioning would do this, but not yet in every
  // webview the apps run in.
  const probe = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<{
    flipped: boolean;
    left?: number;
    top?: number;
    maxHeight?: number;
  }>({ flipped: false });
  // Before the placement below: a popover that is not shown yet has no size to measure.
  useLayoutEffect(() => {
    if (open && TOP_LAYER) list.current?.showPopover();
  }, [open]);
  useLayoutEffect(() => {
    if (!open || !list.current || !root.current) return setPlace({ flipped: false });
    const trigger = at ? { left: at.x, right: at.x, top: at.y, bottom: at.y } : root.current.getBoundingClientRect();
    const gap = at ? 2 : 6;
    // Where "fixed" starts: the window (always in the top layer), or a transformed ancestor (a dialog popping in).
    const origin = (!TOP_LAYER && probe.current?.getBoundingClientRect()) || { left: 0, top: 0 };
    const below = window.innerHeight - trigger.bottom;
    const above = trigger.top;
    const [room, other] = side === "above" ? [above, below] : [below, above];
    // offsetHeight, not the rect: the pop-in animation scales the box. 14 = the gap and a margin.
    const needed = list.current.offsetHeight + 14;
    const flipped = needed > room && other > room;
    const fits = Math.max(room, other) - 14;
    // No room on either side: the bigger one, and the menu scrolls inside it.
    const maxHeight = needed - 14 > fits ? Math.max(fits, 120) : undefined;
    const height = maxHeight ?? needed - 14;
    const width = list.current.offsetWidth;
    const upwards = (side === "above") !== flipped;
    const top = upwards ? trigger.top - gap - height : trigger.bottom + gap;
    const wanted = align === "end" ? trigger.right - width : trigger.left;
    const left = Math.max(8, Math.min(wanted, window.innerWidth - width - 8));
    setPlace({ flipped, maxHeight, left: left - origin.left, top: top - origin.top });
  }, [open, side, align, at?.x, at?.y]);
  // A fixed menu would stay behind when what it belongs to scrolls away or the window changes size.
  useEffect(() => {
    if (!open) return;
    const onScroll = (event: Event) => {
      if (!list.current?.contains(event.target as Node)) closeRef.current();
    };
    const onResize = () => closeRef.current();
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);
  const opensAbove = (side === "above") !== place.flipped;

  const moveFocus = (key: string) => {
    const buttons = [...(list.current?.querySelectorAll<HTMLButtonElement>(ITEM) ?? [])];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = { Home: 0, End: buttons.length - 1, ArrowDown: index + 1, ArrowUp: index - 1 }[key]!;
    buttons[(next + buttons.length) % buttons.length]?.focus();
  };

  return (
    <div ref={root} className={clsx("relative inline-flex", className)}>
      {open && !TOP_LAYER && <span ref={probe} aria-hidden className="pointer-events-none fixed top-0 left-0 size-0" />}
      {trigger?.({
        open,
        toggle: () => setOpen(!open),
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": id,
      })}
      {open && (
        <div
          ref={list}
          id={id}
          role="menu"
          aria-label={label ?? labels.actions}
          popover={TOP_LAYER ? "manual" : undefined}
          onKeyDown={(event) => {
            if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              moveFocus(event.key);
            }
            // Tab leaves the menu: it closes, and Tab carries on from the button that opened it.
            if (event.key === "Tab") closeToTrigger();
          }}
          data-side={opensAbove ? "above" : "below"}
          style={{ maxHeight: place.maxHeight, left: place.left, top: place.top }}
          className={clsx(
            // inset-auto and m-0 undo the popover's centring, so left and top place it.
            "fixed inset-auto z-[var(--uwu-z-menu)] m-0 flex max-h-[min(75vh,520px)] w-max max-w-[min(360px,calc(100vw-48px))] min-w-[200px] animate-pop flex-col overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-float",
            place.top === undefined && "invisible",
            opensAbove ? "origin-bottom" : "origin-top",
          )}
        >
          {sections(items).map((section, sectionIndex) =>
            section.heading === undefined ? (
              <Entries key={sectionIndex} entries={section.entries} close={closeToTrigger} />
            ) : (
              <div
                key={sectionIndex}
                role="group"
                aria-labelledby={`${id}-h${sectionIndex}`}
                className={clsx("flex flex-col", sectionIndex > 0 && "mt-1 border-t border-hairline pt-1")}
              >
                <p
                  id={`${id}-h${sectionIndex}`}
                  role="presentation"
                  className="px-3 pt-1.5 pb-1 text-badge font-bold tracking-wide text-muted uppercase"
                >
                  {section.heading}
                </p>
                <Entries entries={section.entries} close={closeToTrigger} />
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}

function Entries({ entries, close }: { entries: (MenuItem | MenuNote | "separator")[]; close: () => void }) {
  // With one tick in the list every label lines up behind the same tick column.
  const ticks = entries.some((item) => item !== "separator" && "onSelect" in item && item.checked !== undefined);
  return entries.map((item, index) =>
    item === "separator" ? (
      <hr key={index} role="separator" className="mx-2 my-1 shrink-0 border-hairline" />
    ) : "note" in item ? (
      <p key={index} role="presentation" className="px-3 py-1.5 text-caption text-muted">
        {item.note}
      </p>
    ) : (
      <button
        key={index}
        type="button"
        role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
        aria-checked={item.checked}
        aria-keyshortcuts={item.shortcut}
        disabled={item.disabled}
        onClick={() => {
          close();
          item.onSelect();
        }}
        className={clsx(
          "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-left text-meta font-medium break-words hover:bg-accent-tint/60 focus:bg-accent-tint/60 focus:outline-hidden disabled:opacity-50",
          item.danger && "text-danger-ink",
        )}
      >
        {ticks && (
          <span className="flex size-4 shrink-0 items-center justify-center text-accent-ink">
            {item.checked && <Icon icon={Check} />}
          </span>
        )}
        {item.icon && <Icon icon={item.icon} className={item.danger ? undefined : "text-muted"} />}
        <span className="min-w-0 flex-auto">{item.label}</span>
        {item.shortcut && (
          <kbd aria-hidden className="ms-4 shrink-0 font-[inherit] text-caption text-muted">
            {item.shortcut}
          </kbd>
        )}
      </button>
    ),
  );
}
