import { describe, expect, it } from "vitest";
import { applyAppearance, bootScript, resolveAppearance } from "../src/lib/appearance";

const system = { dark: true, contrast: false, reducedMotion: true };

describe("appearance", () => {
  it("follows the system where asked", () => {
    expect(resolveAppearance({ theme: "system" }, system)).toEqual({
      theme: "dark",
      contrast: "normal",
      motion: "reduced",
      accent: "pink",
    });
  });

  it("lets the settings win over the system", () => {
    expect(resolveAppearance({ theme: "light", contrast: "high", motion: "on" }, system)).toEqual({
      theme: "light",
      contrast: "high",
      motion: "full",
      accent: "pink",
    });
  });

  it("writes data attributes on <html>", () => {
    applyAppearance({ theme: "dark", contrast: "high", motion: "reduced", accent: "pink" });
    const { dataset } = document.documentElement;
    expect([dataset.theme, dataset.contrast, dataset.motion]).toEqual(["dark", "high", "reduced"]);
  });

  it("has a boot script that sets the theme before the first paint", () => {
    window.matchMedia = ((query: string) => ({ matches: query.includes("dark") })) as typeof window.matchMedia;
    localStorage.setItem("app.settings", JSON.stringify({ theme: "system", motion: "off" }));
    document.documentElement.removeAttribute("data-theme");
    new Function(bootScript("app.settings"))();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.motion).toBe("reduced");
  });

  it("sets data-accent for a preset and removes it for pink", () => {
    applyAppearance({ theme: "light", contrast: "normal", motion: "full", accent: "violet" });
    expect(document.documentElement.dataset.accent).toBe("violet");
    applyAppearance({ theme: "light", contrast: "normal", motion: "full", accent: "pink" });
    expect(document.documentElement.dataset.accent).toBeUndefined();
  });

  it("falls back to pink for an unknown accent", () => {
    expect(resolveAppearance({ theme: "light", accent: "lime" as never }, system).accent).toBe("pink");
  });

  it("restores the accent in the boot script", () => {
    localStorage.setItem("app.accent", JSON.stringify({ accent: "teal" }));
    new Function(bootScript("app.accent"))();
    expect(document.documentElement.dataset.accent).toBe("teal");
    localStorage.setItem("app.accent", JSON.stringify({ accent: "<x>" }));
    document.documentElement.removeAttribute("data-accent");
    new Function(bootScript("app.accent"))();
    expect(document.documentElement.dataset.accent).toBeUndefined();
  });

  it("survives broken settings", () => {
    localStorage.setItem("broken", "{");
    expect(() => new Function(bootScript("broken"))()).not.toThrow();
  });
});
