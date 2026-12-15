import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { PresetBar } from "../src/components/PresetBar";
import { CHANNEL_ICON_KEYS, CHANNEL_ICONS, channelIcon } from "../src/icons/channels";
import { ROOT } from "./tokens";

describe("PresetBar", () => {
  it("picks a preset and shows the line for the current one", () => {
    const onChange = vi.fn();
    render(
      <PresetBar
        label="Voreinstellung"
        value="balanced"
        onChange={onChange}
        descriptions={{ balanced: "Erinnerungen an, Chats nur lokal." }}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Voreinstellung" });
    const hint = document.getElementById(group.getAttribute("aria-describedby")!);
    expect(hint?.textContent).toBe("Erinnerungen an, Chats nur lokal.");
    expect(screen.getByRole("radio", { name: "Ausgewogen", checked: true })).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Alles an" }));
    expect(onChange).toHaveBeenCalledWith("on");
  });

  it("shows Eigene as chosen but never as a target", () => {
    const onChange = vi.fn();
    render(<PresetBar label="Voreinstellung" value="custom" onChange={onChange} labels={{ off: "Ruhig" }} />);
    const custom = screen.getByRole("radio", { name: "Eigene" });
    expect(custom.getAttribute("aria-checked")).toBe("true");
    expect((custom as HTMLButtonElement).disabled).toBe(true);
    expect(custom.className).not.toContain("opacity-55");
    // The tab stop falls back to the first preset; arrows skip Eigene.
    const quiet = screen.getByRole("radio", { name: "Ruhig" });
    expect(quiet.getAttribute("tabindex")).toBe("0");
    fireEvent.keyDown(quiet, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenCalledWith("on");
    fireEvent.click(custom);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("channel icons", () => {
  it("are listed in docs/icons.md, same keys, same order", () => {
    const doc = readFileSync(join(ROOT, "docs/icons.md"), "utf8");
    const section = doc.slice(doc.indexOf("## Channel icons"));
    const keys = [...section.matchAll(/^\| `([a-z]+)` +\|/gm)].map((m) => m[1]);
    expect(keys).toEqual(CHANNEL_ICON_KEYS);
  });

  it("fall back to message for unknown keys", () => {
    expect(channelIcon("camera")).toBe(CHANNEL_ICONS.camera);
    expect(channelIcon("toString")).toBe(CHANNEL_ICONS.message);
    expect(channelIcon(null)).toBe(CHANNEL_ICONS.message);
  });

  it("use only lowercase ASCII keys (the server stores them as they are)", () => {
    for (const key of CHANNEL_ICON_KEYS) expect(key).toMatch(/^[a-z]{2,16}$/);
  });
});
