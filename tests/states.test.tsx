import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Skeleton } from "../src/components/Skeleton";
import { createToasts } from "../src/components/Toaster";
import { Tooltip } from "../src/components/Tooltip";
import { leave, sharedName, useDelayedVisible, useWindowActive, viewTransition } from "../src/lib/states";
import { ROOT } from "./tokens";

const css = (file: string) => readFileSync(join(ROOT, "src/css", file), "utf8");

describe("useDelayedVisible", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("never shows for a fast answer", () => {
    const { result, rerender } = renderHook(({ busy }) => useDelayedVisible(busy), { initialProps: { busy: true } });
    act(() => vi.advanceTimersByTime(300));
    rerender({ busy: false });
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current).toBe(false);
  });

  it("shows after the delay and stays for the minimum", () => {
    const { result, rerender } = renderHook(({ busy }) => useDelayedVisible(busy), { initialProps: { busy: true } });
    act(() => vi.advanceTimersByTime(400));
    expect(result.current).toBe(true);
    rerender({ busy: false });
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(400));
    expect(result.current).toBe(false);
  });
});

describe("tooltip delay", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("waits on hover and shows at once on focus", () => {
    render(
      <>
        <Tooltip content="Hover">a</Tooltip>
        <Tooltip content="Fokus">b</Tooltip>
      </>,
    );
    fireEvent.mouseEnter(screen.getByText("a"));
    expect(screen.getByText("Hover").className).toContain("hidden");
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByText("Hover").className).not.toContain("hidden");
    fireEvent.mouseLeave(screen.getByText("a"));
    vi.advanceTimersByTime(1000);
    fireEvent.focus(screen.getByText("b"));
    expect(screen.getByText("Fokus").className).not.toContain("hidden");
  });
});

describe("toasts", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("keeps a toast with an action longer", () => {
    const toasts = createToasts();
    toasts.show("Gelöscht", { action: { label: "Rückgängig", run: () => undefined } } as never);
    toasts.show("Gespeichert");
    vi.advanceTimersByTime(6000);
    expect(toasts.get().map((t) => t.message)).toEqual(["Gelöscht"]);
    vi.advanceTimersByTime(4000);
    expect(toasts.get()).toEqual([]);
  });
});

describe("window and transitions", () => {
  it("marks an inactive window", () => {
    const focus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    const { result, unmount } = renderHook(() => useWindowActive());
    expect(result.current).toBe(false);
    expect(document.documentElement.dataset.window).toBe("inactive");
    focus.mockReturnValue(true);
    act(() => window.dispatchEvent(new Event("focus")));
    expect(document.documentElement.dataset.window).toBe("active");
    unmount();
    expect(document.documentElement.dataset.window).toBeUndefined();
    focus.mockRestore();
  });

  it("runs the update without the View Transitions API", async () => {
    const update = vi.fn();
    await viewTransition(update);
    expect(update).toHaveBeenCalledOnce();
  });

  it("makes safe shared names", () => {
    expect(sharedName("avatar", "a@b.de").viewTransitionName).toMatch(/^uwu-avatar-a[\w-]+de$/);
    expect(sharedName("avatar", "x y")).not.toEqual(sharedName("avatar", "x_y"));
  });

  it("removes at once under reduced motion", () => {
    document.documentElement.dataset.motion = "reduced";
    const done = vi.fn();
    leave(document.createElement("div"), done);
    expect(done).toHaveBeenCalledOnce();
    delete document.documentElement.dataset.motion;
  });
});

describe("Skeleton", () => {
  it("is hidden from screen readers and ends a paragraph short", () => {
    const { container } = render(<Skeleton lines={3} />);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll(".uwu-skeleton")).toHaveLength(3);
    expect(container.querySelectorAll(".uwu-skeleton")[2]?.className).toContain("w-3/5");
  });
});

describe("state CSS", () => {
  it("only animates under full motion", () => {
    const motion = css("motion.css");
    const states = motion.slice(motion.indexOf("the moving half"));
    for (const rule of states.match(/^\s*[^@\n{}]*\{[^}]*animation:\s*uwu-[^}]*\}/gm) ?? [])
      expect(rule).toContain(':root:not([data-motion="reduced"])');
  });

  it("prints light and without chrome", () => {
    const print = css("print.css");
    expect(print).toContain("@media print");
    expect(print).toContain("[data-uwu-no-print]");
  });

  it("drops tracking for CJK", () => {
    expect(css("base.css")).toMatch(/:lang\(ko\) \{[^}]*letter-spacing: 0/);
  });
});
