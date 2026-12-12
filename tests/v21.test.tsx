import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "../src/components/Dialog";
import { Fingerprint, hexBytes, randomart } from "../src/components/Fingerprint";
import { Field } from "../src/components/Field";
import { Menu } from "../src/components/Menu";
import { ProgressBar } from "../src/components/ProgressBar";
import { charClasses, PasswordInput, SecretField } from "../src/components/Secret";
import { Segmented } from "../src/components/Segmented";
import { StatusPill } from "../src/components/Status";
import { ICONS } from "../src/icons/vocabulary";
import { bootFile, bootScript } from "../src/lib/appearance";
import { edgeByHalf, startPointerDrag } from "../src/lib/dragDrop";

afterEach(() => vi.useRealTimers());

describe("Menu (2.1)", () => {
  it("opens at a point without a trigger and gives focus back on Escape", () => {
    const before = document.createElement("button");
    document.body.append(before);
    before.focus();
    const onOpenChange = vi.fn();
    render(
      <Menu open at={{ x: 40, y: 50 }} onOpenChange={onOpenChange} items={[{ label: "Kopieren", onSelect() {} }]} />,
    );
    expect(document.activeElement).toBe(screen.getByRole("menuitem"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(document.activeElement).toBe(before);
    before.remove();
  });

  it("draws ticks, shortcuts and notes", () => {
    render(
      <Menu
        open
        at={{ x: 0, y: 0 }}
        items={[
          { label: "Zeilenumbruch", checked: true, shortcut: "Alt+Z", onSelect() {} },
          { label: "Minimap", checked: false, onSelect() {} },
          { note: "Nur in Textdateien" },
        ]}
      />,
    );
    const [wrap, map] = screen.getAllByRole("menuitemcheckbox") as [HTMLElement, HTMLElement];
    expect(wrap.getAttribute("aria-checked")).toBe("true");
    expect(map.getAttribute("aria-checked")).toBe("false");
    expect(wrap.getAttribute("aria-keyshortcuts")).toBe("Alt+Z");
    expect(screen.getByText("Alt+Z").tagName).toBe("KBD");
    expect(screen.getByText("Nur in Textdateien").closest("button")).toBeNull();
  });
});

describe("Dialog (2.1)", () => {
  it("never starts on a [data-secondary] button, so Enter can't trust a key by accident", () => {
    // jsdom has no showModal(); this one opens and focuses the first button, like the browser.
    const proto = HTMLDialogElement.prototype as { showModal?: () => void };
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
      this.querySelector("button")?.focus();
    };
    render(
      <Dialog open onClose={() => {}} title="Unbekannter Schlüssel">
        <button data-secondary>Vertrauen</button>
        <button data-secondary>Abbrechen</button>
      </Dialog>,
    );
    delete proto.showModal;
    expect(document.activeElement?.tagName).toBe("DIALOG");
  });

  it("pads the body and keeps a fixed height when asked", () => {
    render(
      <Dialog open onClose={() => {}} title="Einstellungen" width="lg" padded fixedHeight>
        <p>Inhalt</p>
      </Dialog>,
    );
    expect(screen.getByText("Inhalt").parentElement!.className).toContain("px-6");
    expect(document.querySelector("dialog")!.className).toContain("h-[min(660px,calc(100svh-48px))]");
  });
});

describe("Segmented with numbers", () => {
  it("hands back the number", () => {
    const onChange = vi.fn();
    render(
      <Segmented<number>
        label="Bildrate"
        value={30}
        onChange={onChange}
        options={[
          { value: 30, label: "30" },
          { value: 60, label: "60" },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "60" }));
    expect(onChange).toHaveBeenCalledWith(60);
  });
});

describe("ProgressBar and StatusPill", () => {
  it("shows unknown progress as a busy striped bar without a value", () => {
    render(<ProgressBar share={null} label="Installiere" />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-busy")).toBe("true");
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.firstElementChild!.className).toContain("uwu-progress-stripes");
  });

  it("says the whole sentence of a status pill", () => {
    render(<StatusPill state="online" label="Bereit" title="AirPlay ist bereit" />);
    expect(screen.getByRole("status", { name: "AirPlay ist bereit" }).textContent).toContain("Bereit");
  });

  it("has the new device and place icons", () => {
    for (const meaning of [
      "tablet",
      "laptop",
      "cast",
      "shareScreen",
      "wired",
      "music",
      "videos",
      "removable",
      "gridView",
      "listView",
    ])
      expect(ICONS).toHaveProperty(meaning);
  });
});

describe("Secrets", () => {
  it("PasswordInput shows what was typed and warns about Caps Lock", () => {
    render(<Field label="Passwort">{(id) => <PasswordInput id={id} defaultValue="geheim" />}</Field>);
    const input = screen.getByLabelText("Passwort");
    expect(input.getAttribute("type")).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Anzeigen" }));
    expect(input.getAttribute("type")).toBe("text");
    fireEvent.keyDown(input, { key: "A", modifierCapsLock: true });
    const note = screen.getByText("Die Feststelltaste ist an.");
    expect(input.getAttribute("aria-describedby")).toContain(note.id);
  });

  it("SecretField hides the length, shows for a while, then hides again", () => {
    vi.useFakeTimers();
    render(<SecretField value="aB3$xyz9" label="Passwort" revealSeconds={2} />);
    expect(screen.queryByText("aB3$xyz9")).toBeNull();
    expect(screen.getByText("Passwort, verdeckt")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Anzeigen" }));
    expect(document.body.textContent).toContain("aB3$");
    act(() => void vi.advanceTimersByTime(2100));
    expect(screen.getByText("Passwort, verdeckt")).toBeTruthy();
  });

  it("SecretField copies and clears the clipboard only if it still holds the secret", async () => {
    vi.useFakeTimers();
    let board = "";
    const clipboard = { write: async (t: string) => void (board = t), read: async () => board };
    const onCopied = vi.fn();
    render(
      <SecretField value="s3cret" label="Schlüssel" clipboard={clipboard} onCopied={onCopied} clearSeconds={30} />,
    );
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Kopieren" })));
    expect(board).toBe("s3cret");
    expect(onCopied).toHaveBeenCalledWith("Kopiert. Wird in 30 s gelöscht.");
    await act(async () => void (await vi.advanceTimersByTimeAsync(30_000)));
    expect(board).toBe("");
  });

  it("tells digits and symbols apart", () => {
    expect(charClasses("l1I|")).toEqual([
      { kind: "letter", text: "l" },
      { kind: "digit", text: "1" },
      { kind: "letter", text: "I" },
      { kind: "symbol", text: "|" },
    ]);
  });
});

describe("Fingerprint", () => {
  it("draws the OpenSSH randomart", () => {
    // ssh-keygen's walk for 16 zero bytes: up-left every step, piling up in the corner.
    const art = randomart(new Array(16).fill(0));
    expect(art).toHaveLength(9);
    expect(art.every((row) => row.length === 17)).toBe(true);
    expect(art[4]![8]).toBe("S");
    expect(art[0]![0]).toBe("E");
    expect(hexBytes("ab:CD:01")).toEqual([0xab, 0xcd, 0x01]);
    expect(hexBytes("SHA256:xyz")).toEqual([]);
  });

  it("warns about a changed key and shows words on request", () => {
    render(<Fingerprint value="abcd1234ef567890" state="changed" words={["Apfel", "Birne"]} />);
    expect(screen.getByRole("alert").textContent).toContain("nicht der, den du zuletzt bestätigt hast");
    expect(screen.queryByText("Apfel · Birne")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Als Wörter zeigen" }));
    expect(screen.getByText("Apfel · Birne")).toBeTruthy();
    expect(screen.getByText("abcd").tagName).toBe("SPAN");
  });
});

describe("Pointer drag", () => {
  it("drags after a few pixels, marks the edge and drops; Esc-free click stays a click", () => {
    const row = document.createElement("div");
    row.dataset.uwuPointerDrop = "";
    row.getBoundingClientRect = () => ({
      top: 0,
      height: 40,
      bottom: 40,
      left: 0,
      right: 100,
      width: 100,
      x: 0,
      y: 0,
      toJSON() {},
    });
    document.body.append(row);
    document.elementsFromPoint = () => [row];
    const onDrop = vi.fn();
    startPointerDrag(
      { button: 0, clientX: 10, clientY: 10, pointerId: 1 },
      {
        data: "host-1",
        cards: [{ title: "Server" }],
        accept: edgeByHalf,
        onDrop,
      },
    );
    fireEvent(window, new PointerEvent("pointermove", { pointerId: 1, clientX: 11, clientY: 11 }));
    expect(document.querySelector(".uwu-drag-ghost")).toBeNull();
    fireEvent(window, new PointerEvent("pointermove", { pointerId: 1, clientX: 20, clientY: 35 }));
    expect(document.querySelector(".uwu-drag-ghost")).not.toBeNull();
    expect(row.dataset.uwuDropEdge).toBe("after");
    fireEvent(window, new PointerEvent("pointerup", { pointerId: 1, clientX: 20, clientY: 35 }));
    expect(onDrop).toHaveBeenCalledWith({ element: row, edge: "after", data: "host-1" });
    expect(row.dataset.uwuDropEdge).toBeUndefined();
    expect(document.querySelector(".uwu-drag-ghost")).toBeNull();
    row.remove();
  });
});

describe("boot.js", () => {
  it("is the boot script with the key from its own data-key", () => {
    const key = 'document.currentScript&&document.currentScript.dataset.key||"uwu.settings"';
    expect(bootFile()).toContain(key);
    expect(bootFile().replace(key, '"x"')).toBe(bootScript("x"));
  });
});
