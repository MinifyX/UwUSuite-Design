import { act, fireEvent, render, screen } from "@testing-library/react";
import { Settings } from "lucide-react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Avatar, avatarColor, initials } from "../src/components/Avatar";
import { Button, IconButton } from "../src/components/Button";
import { SettingRow } from "../src/components/Card";
import { CommandPalette } from "../src/components/CommandPalette";
import { Dialog } from "../src/components/Dialog";
import { controlClass, Field, TextInput } from "../src/components/Field";
import { Menu } from "../src/components/Menu";
import { Badge } from "../src/components/Pill";
import { ProgressBar } from "../src/components/ProgressBar";
import {
  formatAmount,
  ReceiptCard,
  ReceiptDeleteDialog,
  ReceiptMonthHeader,
  ReceiptRow,
} from "../src/components/Receipt";
import { ResizeHandle } from "../src/components/ResizeHandle";
import { UploadButton } from "../src/components/UploadButton";
import { Segmented } from "../src/components/Segmented";
import { Section } from "../src/components/Section";
import { Switch, Toggle } from "../src/components/Switch";
import { TabPanel, Tabs, useTabsId } from "../src/components/Tabs";
import { detectPlatform, TitleBar } from "../src/components/TitleBar";
import { createToasts, Toaster } from "../src/components/Toaster";
import { Tooltip } from "../src/components/Tooltip";
import { Wordmark } from "../src/components/Wordmark";
import { UwuLabels } from "../src/lib/labels";

afterEach(() => vi.useRealTimers());

describe("Button", () => {
  it("is a plain button that turns busy", () => {
    render(<Button busy>Senden</Button>);
    const button = screen.getByRole("button", { name: "Senden" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.getAttribute("aria-busy")).toBe("true");
  });

  it("keeps the focus while busy and does nothing when clicked", () => {
    const click = vi.fn();
    const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const form = (busy: boolean) => (
      <form onSubmit={submit}>
        <Button type="submit" busy={busy} onClick={click}>
          Senden
        </Button>
      </form>
    );
    const { rerender } = render(form(false));
    const button = screen.getByRole("button", { name: "Senden" });
    button.focus();
    rerender(form(true));
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    expect(click).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
    rerender(form(false));
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
    expect(submit).toHaveBeenCalledOnce();
  });

  it("gives an icon button its label as name and tooltip", () => {
    render(<IconButton icon={Settings} label="Einstellungen" active />);
    const button = screen.getByRole("button", { name: "Einstellungen" });
    expect(button.getAttribute("title")).toBe("Einstellungen");
    expect(button.getAttribute("aria-pressed")).toBe("true");
  });

  it("lets the caller place an icon button", () => {
    render(<IconButton icon={Settings} label="Anzeigen" className="absolute right-1.5" />);
    render(<IconButton icon={Settings} label="Mehr" />);
    expect(screen.getByRole("button", { name: "Anzeigen" }).className.split(" ")).not.toContain("relative");
    expect(screen.getByRole("button", { name: "Mehr" }).className.split(" ")).toContain("relative");
  });
});

describe("Field", () => {
  it("connects label, control and hint", () => {
    render(
      <Field label="Name" hint="So sehen dich die anderen">
        {(id, note) => <TextInput id={id} aria-describedby={note} />}
      </Field>,
    );
    const input = screen.getByLabelText("Name");
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toBe(
      "So sehen dich die anderen",
    );
  });

  it("links its note and error state to the control without the render prop's help", () => {
    const { rerender } = render(
      <Field label="Port" hint="Meist 7000" error="Nur Zahlen">
        {(id) => <TextInput id={id} />}
      </Field>,
    );
    const input = screen.getByLabelText("Port");
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toBe("Nur Zahlen");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    rerender(
      <Field label="Port" error="Nur Zahlen">
        {(id) => <TextInput id={id} aria-describedby="eigene" aria-invalid={false} />}
      </Field>,
    );
    expect(input.getAttribute("aria-describedby")).toBe("eigene");
    expect(input.getAttribute("aria-invalid")).toBe("false");
  });

  it("shows the error instead of the hint", () => {
    render(
      <Field label="Port" hint="Meist 7000" error="Nur Zahlen">
        {(id) => <TextInput id={id} />}
      </Field>,
    );
    expect(screen.getByRole("alert").textContent).toBe("Nur Zahlen");
    expect(screen.queryByText("Meist 7000")).toBeNull();
  });

  it("draws the outline in the full control colour and a readable placeholder (WCAG 1.4.11, 1.4.3)", () => {
    render(<TextInput aria-label="Name" placeholder="Mini" />);
    const classes = screen.getByLabelText("Name").className.split(/\s+/);
    expect(classes).toContain("border-control");
    expect(classes).toContain("placeholder:text-muted");
    expect(classes.some((c) => /^(border|bg)-control\//.test(c) || c === "placeholder:text-faint")).toBe(false);
  });
});

describe("Toggle and Segmented", () => {
  it("switches on click", () => {
    function Harness() {
      const [on, setOn] = useState(false);
      return <Toggle checked={on} onChange={setOn} label="AirPlay" />;
    }
    render(<Harness />);
    const toggle = screen.getByRole("switch", { name: "AirPlay" });
    expect(toggle.className.split(/\s+/)).toContain("bg-control");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("true");
  });

  it("moves with the arrow keys", () => {
    const onChange = vi.fn();
    render(
      <Segmented
        label="Design"
        value="system"
        onChange={onChange}
        options={[
          { value: "system", label: "System" },
          { value: "light", label: "Hell" },
          { value: "dark", label: "Dunkel" },
        ]}
      />,
    );
    fireEvent.keyDown(screen.getByRole("radiogroup"), { key: "ArrowLeft" });
    expect(onChange).toHaveBeenCalledWith("dark");
  });

  it("skips a disabled option and keeps a tab stop", () => {
    const onChange = vi.fn();
    render(
      <Segmented
        label="Design"
        value="light"
        onChange={onChange}
        options={[
          { value: "system", label: "System" },
          { value: "light", label: "Hell", disabled: true },
          { value: "dark", label: "Dunkel" },
        ]}
      />,
    );
    const hell = screen.getByRole("radio", { name: "Hell" }) as HTMLButtonElement;
    expect(hell.disabled).toBe(true);
    expect(screen.getByRole("radio", { name: "System" }).tabIndex).toBe(0);
    fireEvent.keyDown(screen.getByRole("radiogroup"), { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("dark");
  });

  it("can be disabled as a whole", () => {
    const onChange = vi.fn();
    render(
      <Segmented
        label="Server"
        value="cloud"
        disabled
        onChange={onChange}
        options={[
          { value: "cloud", label: "Cloud" },
          { value: "own", label: "Eigener" },
        ]}
      />,
    );
    const group = screen.getByRole("radiogroup");
    expect(group.getAttribute("aria-disabled")).toBe("true");
    for (const radio of screen.getAllByRole("radio")) expect((radio as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(group, { key: "ArrowRight" });
    fireEvent.click(screen.getByRole("radio", { name: "Eigener" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("marks the choice with a shape in high contrast", () => {
    render(
      <Segmented
        label="Ton"
        value="a"
        onChange={() => {}}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />,
    );
    expect(screen.getByRole("radio", { name: "A" }).className).toContain("contrast-high:outline-ink");
    expect(screen.getByRole("radio", { name: "B" }).className).not.toContain("outline");
  });
});

describe("controlClass", () => {
  it("drops w-full only when the caller gives a width of its own", () => {
    expect(controlClass()).toContain("w-full");
    expect(controlClass("sm:w-40")).toContain("w-full");
    expect(controlClass("w-[4.5rem]").split(" ")).not.toContain("w-full");
    expect(controlClass("mt-2 size-10").split(" ")).not.toContain("w-full");
    expect(controlClass("min-w-0").split(" ")).toContain("w-full");
  });
});

describe("Tooltip", () => {
  it("wrapping a control adds no tab stop and describes the control", () => {
    render(
      <Tooltip content="Pakete" wrapsControl side="right">
        <button type="button">P</button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "P" });
    expect(button.parentElement!.hasAttribute("tabindex")).toBe(false);
    expect(document.getElementById(button.getAttribute("aria-describedby")!)!.textContent).toBe("Pakete");
  });
});

describe("Badge", () => {
  it("hides at zero and caps at 999+", () => {
    const { container, rerender } = render(<Badge count={0} />);
    expect(container.textContent).toBe("");
    rerender(<Badge count={1200} />);
    expect(container.textContent).toBe("999+");
  });
});

describe("Menu", () => {
  it("opens, selects and closes on Escape", () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={({ toggle, ...props }) => (
          <button type="button" onClick={toggle} {...props}>
            Mehr
          </button>
        )}
        items={[
          { label: "Löschen", onSelect, danger: true },
          "separator",
          { label: "Archivieren", onSelect: () => {} },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mehr" }));
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Mehr" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Löschen" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
  });
  it("names the open menu", () => {
    const trigger = ({ toggle, ...props }: { toggle: () => void }) => (
      <button type="button" onClick={toggle} {...props}>
        Mehr
      </button>
    );
    const items = [{ label: "Löschen", onSelect: () => {} }];
    const { unmount } = render(<Menu trigger={trigger} items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "Mehr" }));
    expect(screen.getByRole("menu", { name: "Aktionen" })).toBeTruthy();
    unmount();
    render(<Menu trigger={trigger} items={items} label="Ordner-Aktionen" />);
    fireEvent.click(screen.getByRole("button", { name: "Mehr" }));
    expect(screen.getByRole("menu", { name: "Ordner-Aktionen" })).toBeTruthy();
  });
  it("opens upwards when there is no room below", () => {
    const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(300);
    const rect = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({ top: window.innerHeight - 60, bottom: window.innerHeight - 30 } as DOMRect);
    render(
      <Menu
        trigger={({ toggle, ...props }) => (
          <button type="button" onClick={toggle} {...props}>
            Mehr
          </button>
        )}
        items={[{ label: "Archivieren", onSelect: () => {} }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mehr" }));
    expect(screen.getByRole("menu").dataset.side).toBe("above");
    height.mockRestore();
    rect.mockRestore();
  });
  it("stays inside the window when its button sits at the left edge", () => {
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(280);
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      // The probe marks where "fixed" starts: the window's corner here.
      if (this.tagName === "SPAN") return { left: 0, top: 0 } as DOMRect;
      return { left: 100, right: 130, top: 40, bottom: 70 } as DOMRect;
    });
    render(
      <Menu
        align="end"
        trigger={({ toggle, ...props }) => (
          <button type="button" onClick={toggle} {...props}>
            Mehr
          </button>
        )}
        items={[{ label: "Aus „Alle Postfächer“ ausblenden", onSelect: () => {} }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mehr" }));
    const menu = screen.getByRole("menu");
    expect(menu.style.left).toBe("8px");
    expect(menu.style.top).toBe("76px");
    fireEvent.scroll(document);
    expect(screen.queryByRole("menu")).toBeNull();
    width.mockRestore();
    rect.mockRestore();
  });
  it("moves with Home/End, closes on Tab and gives focus back to its button", () => {
    render(
      <Menu
        trigger={({ toggle, ...props }) => (
          <button type="button" onClick={toggle} {...props}>
            Mehr
          </button>
        )}
        items={[
          { label: "Eins", onSelect: () => {} },
          { label: "Zwei", onSelect: () => {} },
          { label: "Drei", onSelect: () => {} },
        ]}
      />,
    );
    const button = screen.getByRole("button", { name: "Mehr" });
    fireEvent.click(button);
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "End" });
    expect(document.activeElement?.textContent).toBe("Drei");
    fireEvent.keyDown(menu, { key: "Home" });
    expect(document.activeElement?.textContent).toBe("Eins");
    fireEvent.keyDown(menu, { key: "Tab" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("menuitem", { name: "Zwei" }));
    expect(document.activeElement).toBe(button);
  });

  it("labels its sections with headings and scrolls when long", () => {
    render(
      <Menu
        open
        trigger={(props) => (
          <button type="button" onClick={props.toggle}>
            KI
          </button>
        )}
        items={[
          { label: "Schreiben", onSelect: () => {} },
          { heading: "Umschreiben" },
          { label: "Kürzer", onSelect: () => {} },
          { label: "Freundlicher", onSelect: () => {} },
          { heading: "Mehr" },
          { label: "Anpassen", onSelect: () => {} },
        ]}
      />,
    );
    const groups = screen.getAllByRole("group");
    expect(
      groups.map(
        (group) =>
          group.getAttribute("aria-labelledby") &&
          document.getElementById(group.getAttribute("aria-labelledby")!)?.textContent,
      ),
    ).toEqual(["Umschreiben", "Mehr"]);
    expect(screen.getByRole("group", { name: "Umschreiben" }).querySelectorAll("[role=menuitem]")).toHaveLength(2);
    expect(screen.getAllByRole("menuitem")).toHaveLength(4);
    expect(screen.getByRole("menu").className).toContain("overflow-y-auto");
    expect(screen.getByRole("menu").className).toContain("max-h-");
  });
});

describe("Dialog", () => {
  it("closes only the innermost dialog on Escape when one is opened from another", () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <Dialog open onClose={outer} title="Außen">
        <Dialog open onClose={inner} title="Innen">
          <p>Sicher?</p>
        </Dialog>
      </Dialog>,
    );
    const innerDialog = screen.getByText("Sicher?").closest("dialog")!;
    fireEvent(innerDialog, new Event("cancel", { cancelable: true }));
    expect(inner).toHaveBeenCalledOnce();
    expect(outer).not.toHaveBeenCalled();
    fireEvent(innerDialog.parentElement!.closest("dialog")!, new Event("cancel", { cancelable: true }));
    expect(outer).toHaveBeenCalledOnce();
  });

  it("starts on the first control, not the X, and follows a close by the browser", () => {
    // jsdom has no showModal(); this one opens and focuses the first button, like the browser.
    const proto = HTMLDialogElement.prototype as { showModal?: () => void };
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
      this.querySelector("button")?.focus();
    };
    const close = vi.fn();
    render(
      <Dialog open onClose={close} title="Neu">
        <input aria-label="Name" />
      </Dialog>,
    );
    delete proto.showModal;
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    const dialog = screen.getByLabelText("Name").closest("dialog")!;
    fireEvent(dialog, new Event("close"));
    expect(close).not.toHaveBeenCalled(); // still open: a late event from before a reopen
    dialog.removeAttribute("open");
    fireEvent(dialog, new Event("close"));
    expect(close).toHaveBeenCalledOnce();
  });

  it("closes itself on unmount and gives focus back to the opener", () => {
    const proto = HTMLDialogElement.prototype as { showModal?: () => void; close?: () => void };
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    proto.close = function (this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
    const { rerender } = render(<button>Öffnen</button>);
    screen.getByText("Öffnen").focus();
    const view = (open: boolean) => (
      <>
        <button>Öffnen</button>
        {open && (
          <Dialog open onClose={() => {}} title="Neu">
            <input aria-label="Name" />
          </Dialog>
        )}
      </>
    );
    rerender(view(true));
    const dialog = screen.getByLabelText("Name").closest("dialog")!;
    rerender(view(false));
    delete proto.showModal;
    delete proto.close;
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(screen.getByText("Öffnen"));
  });

  it("stays open on a click beside it unless asked to close", () => {
    const close = vi.fn();
    const { rerender } = render(
      <Dialog open onClose={close} title="Neu">
        <p>Inhalt</p>
      </Dialog>,
    );
    const dialog = screen.getByText("Inhalt").closest("dialog")!;
    fireEvent.click(dialog);
    expect(close).not.toHaveBeenCalled();
    rerender(
      <Dialog open onClose={close} title="Neu" closeOnOutsideClick>
        <p>Inhalt</p>
      </Dialog>,
    );
    fireEvent.click(dialog);
    expect(close).toHaveBeenCalledTimes(1);
  });
});

describe("Dialog body", () => {
  afterEach(() => vi.restoreAllMocks());

  it("takes the focus for scrolling only when it is long and holds no control", () => {
    vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(900);
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(300);
    const dialog = (content: React.ReactNode) => (
      <Dialog open onClose={() => {}} title="Kürzel">
        {content}
      </Dialog>
    );
    const { rerender } = render(dialog(<p>Lang</p>));
    expect(screen.getByText("Lang").parentElement?.tabIndex).toBe(0);
    rerender(
      dialog(
        <p>
          Lang <button>Mehr</button>
        </p>,
      ),
    );
    expect(screen.getByText("Lang").parentElement?.hasAttribute("tabindex")).toBe(false);
  });
});

describe("Dialog names", () => {
  it("is named by its title, or by a heading of its own through labelledBy", () => {
    const { rerender } = render(
      <Dialog open onClose={() => {}} title="Neu">
        <p>Inhalt</p>
      </Dialog>,
    );
    const name = () => {
      const dialog = screen.getByText("Inhalt").closest("dialog")!;
      return document.getElementById(dialog.getAttribute("aria-labelledby")!)?.textContent;
    };
    expect(name()).toBe("Neu");
    rerender(
      <Dialog open onClose={() => {}} labelledBy="own">
        <h2 id="own">Verwerfen?</h2>
        <p>Inhalt</p>
      </Dialog>,
    );
    expect(name()).toBe("Verwerfen?");
  });
});

describe("SettingRow", () => {
  it("hands a function child the ids of its label and description", () => {
    render(
      <SettingRow label="Animationen" description="Nur auf diesem Gerät.">
        {({ id, describedBy }) => <Switch id={id} describedBy={describedBy} checked onChange={() => {}} />}
      </SettingRow>,
    );
    const toggle = screen.getByRole("switch", { name: "Animationen" });
    expect(document.getElementById(toggle.getAttribute("aria-describedby")!)?.textContent).toBe(
      "Nur auf diesem Gerät.",
    );
  });
});

describe("ProgressBar", () => {
  it("clamps the share, reports it when labelled and turns red when nearly full", () => {
    const { rerender, container } = render(<ProgressBar share={1.4} label="Import" />);
    expect(screen.getByRole("progressbar", { name: "Import" }).getAttribute("aria-valuenow")).toBe("100");
    rerender(<ProgressBar share={0.95} kind="usage" />);
    const track = container.firstElementChild as HTMLElement;
    expect(track.getAttribute("aria-hidden")).toBe("true");
    const fill = track.firstElementChild as HTMLElement;
    expect(fill.className).toContain("bg-danger");
    expect(fill.style.width).toBe("95%");
    rerender(<ProgressBar share={0.001} kind="usage" />);
    expect(fill.style.width).toBe("2%");
  });
});

describe("UploadButton", () => {
  const file = new File(["x"], "bericht.pdf", { type: "application/pdf" });
  const drop = (types: string[], files: File[]) => ({ dataTransfer: { types, files, dropEffect: "none" } });

  it("takes a dropped file, swells while it hovers and ignores drags without files", () => {
    const onFiles = vi.fn();
    render(<UploadButton onFiles={onFiles} />);
    const button = screen.getByRole("button", { name: "Datei ablegen oder wählen" });
    fireEvent.dragEnter(button, drop(["text/plain"], []));
    expect(button.dataset.over).toBeUndefined();
    fireEvent.dragEnter(button, drop(["Files"], [file]));
    expect(button.dataset.over).toBe("true");
    expect(button.textContent).toContain("Loslassen zum Hochladen");
    fireEvent.drop(button, drop(["Files"], [file, file]));
    expect(onFiles).toHaveBeenCalledWith([file]); // single unless multiple
    expect(button.dataset.over).toBeUndefined();
  });

  it("shows progress while uploading, refuses drops then, and announces done", () => {
    const onFiles = vi.fn();
    const { rerender } = render(
      <UploadButton onFiles={onFiles} status="uploading" progress={0.42} fileName="bericht.pdf" />,
    );
    const button = screen.getByRole("button", { name: /bericht\.pdf/ });
    expect(button.textContent).toContain("42\u00a0%");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("progressbar", { name: "bericht.pdf" }).getAttribute("value")).toBe("42");
    expect(screen.getByRole("status").textContent).toBe("bericht.pdf wird hochgeladen");
    fireEvent.drop(button, drop(["Files"], [file]));
    expect(onFiles).not.toHaveBeenCalled();
    rerender(<UploadButton onFiles={onFiles} status="done" fileName="bericht.pdf" />);
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("bericht.pdf: Hochgeladen");
    expect(button.className).toContain("bg-accent-solid");
  });

  it("opens the picker on click and hands over the picked files", () => {
    const onFiles = vi.fn();
    const { container } = render(<UploadButton onFiles={onFiles} multiple />);
    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    const click = vi.spyOn(input, "click");
    fireEvent.click(screen.getByRole("button"));
    expect(click).toHaveBeenCalled();
    fireEvent.change(input, { target: { files: [file, file] } });
    expect(onFiles).toHaveBeenCalledWith([file, file]);
  });
});

describe("ResizeHandle", () => {
  it("moves by steps within the limits, jumps with Home and End and resets on Enter", () => {
    const resize = vi.fn();
    const commit = vi.fn();
    const reset = vi.fn();
    render(
      <ResizeHandle
        label="Breite"
        width={200}
        min={180}
        max={400}
        onResize={resize}
        onCommit={commit}
        onReset={reset}
      />,
    );
    const handle = screen.getByRole("separator", { name: "Breite" });
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    fireEvent.keyDown(handle, { key: "ArrowLeft", shiftKey: true });
    fireEvent.keyDown(handle, { key: "End" });
    fireEvent.keyDown(handle, { key: "a" });
    expect(resize.mock.calls.map(([width]) => width)).toEqual([216, 180, 400]);
    expect(commit).toHaveBeenCalledTimes(3);
    fireEvent.keyDown(handle, { key: "Enter" });
    expect(reset).toHaveBeenCalledOnce();
  });
});

describe("toasts", () => {
  it("move into an open modal dialog and back out after it closes", () => {
    const proto = HTMLDialogElement.prototype as { showModal?: () => void };
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    const store = createToasts();
    const view = (open: boolean) => (
      <>
        <Toaster store={store} />
        <Dialog open={open} onClose={() => {}} title="Neu">
          <p>Inhalt</p>
        </Dialog>
      </>
    );
    const { rerender } = render(view(true));
    delete proto.showModal;
    act(() => void store.show("Kopiert"));
    const toast = screen.getByRole("status");
    expect(toast.closest("dialog")).toBe(screen.getByText("Inhalt").closest("dialog"));
    expect(toast.closest("[aria-live]")).not.toBeNull();
    rerender(view(false));
    expect(screen.getByRole("status").closest("dialog")).toBeNull();
    store.dismiss(1);
  });

  it("keeps five at most, lets them go after their time and errors stay", () => {
    vi.useFakeTimers();
    const store = createToasts();
    render(<Toaster store={store} />);
    act(() => {
      for (let i = 1; i <= 6; i++) store.show(`Toast ${i}`);
    });
    expect(screen.queryByText("Toast 1")).toBeNull();
    expect(screen.getAllByRole("status")).toHaveLength(5);
    act(() => {
      store.show("Kaputt", { tone: "error" });
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryAllByRole("status")).toHaveLength(0);
    expect(screen.getByRole("alert").textContent).toContain("Kaputt");
    act(() => vi.advanceTimersByTime(3_600_000));
    fireEvent.click(screen.getByRole("button", { name: "Schließen" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("gives a long text longer", () => {
    vi.useFakeTimers();
    const store = createToasts();
    store.show("x".repeat(100));
    vi.advanceTimersByTime(7999);
    expect(store.get()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(store.get()).toHaveLength(0);
  });

  it("counts the same toast instead of repeating it, but never one with an action", () => {
    vi.useFakeTimers();
    const store = createToasts();
    render(<Toaster store={store} />);
    act(() => {
      store.show("Kopiert");
      store.show("Gesendet");
      vi.advanceTimersByTime(4000);
      store.show("Kopiert");
      store.show("Kopiert");
    });
    expect(screen.getAllByRole("status").map((toast) => toast.textContent)).toEqual(["Gesendet", "Kopiert×3"]);
    // The repeat starts the time again.
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByRole("status").textContent).toBe("Kopiert×3");
    const action = { label: "Rückgängig", run: () => {} };
    act(() => {
      store.show("Gelöscht", { action });
      store.show("Gelöscht", { action });
    });
    expect(screen.getAllByText("Gelöscht")).toHaveLength(2);
  });

  it("fans the stack out and holds all of it, also one that comes in meanwhile", () => {
    vi.useFakeTimers();
    const store = createToasts();
    const { container } = render(<Toaster store={store} />);
    const stack = container.querySelector("[data-uwu-toaster]")!;
    act(() => {
      store.show("Eins");
      store.show("Zwei");
    });
    expect(stack.hasAttribute("data-open")).toBe(false);
    fireEvent.pointerEnter(screen.getAllByRole("status")[1]!);
    expect(stack.hasAttribute("data-open")).toBe(true);
    act(() => void store.show("Drei"));
    act(() => vi.advanceTimersByTime(60_000));
    expect(store.get()).toHaveLength(3);
    // The toast under the pointer went away: no pointerleave, just the next move elsewhere.
    fireEvent.pointerOver(document.body);
    expect(stack.hasAttribute("data-open")).toBe(false);
    // A tap into an iframe sends no pointer event here, the window only loses focus.
    fireEvent.pointerEnter(screen.getAllByRole("status")[1]!);
    expect(stack.hasAttribute("data-open")).toBe(true);
    fireEvent.blur(window);
    expect(stack.hasAttribute("data-open")).toBe(false);
    act(() => vi.advanceTimersByTime(5000));
    expect(store.get()).toHaveLength(0);
  });

  it("hands keyboard focus on when a toast is closed, and back after the last", () => {
    const store = createToasts();
    render(
      <>
        <button type="button">Davor</button>
        <Toaster store={store} />
      </>,
    );
    act(() => {
      store.show("Eins", { tone: "error" });
      store.show("Zwei", { tone: "error" });
    });
    const before = screen.getByRole("button", { name: "Davor" });
    // The keys tell :focus-visible that the keyboard is in use.
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => before.focus());
    const [one, two] = screen.getAllByRole("button", { name: "Schließen" });
    act(() => one!.focus());
    fireEvent.click(one!);
    expect(document.activeElement).toBe(two);
    fireEvent.click(two!);
    expect(document.activeElement).toBe(before);
  });

  it("lets go of the stack when the dialog around it closes with focus on a toast", () => {
    vi.useFakeTimers();
    const proto = HTMLDialogElement.prototype as { showModal?: () => void };
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    const store = createToasts();
    const view = (open: boolean) => (
      <>
        <button type="button">Davor</button>
        <Toaster store={store} />
        <Dialog open={open} onClose={() => {}} title="Neu">
          <p>Inhalt</p>
        </Dialog>
      </>
    );
    const { container, rerender } = render(view(false));
    const before = screen.getByRole("button", { name: "Davor" });
    before.focus();
    rerender(view(true));
    delete proto.showModal;
    act(() => void store.show("Kopiert"));
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => screen.getByRole("status").querySelector("button")!.focus());
    expect(document.querySelector("[data-uwu-toaster]")!.hasAttribute("data-open")).toBe(true);
    rerender(view(false));
    act(() => before.focus());
    expect(container.querySelector("[data-uwu-toaster]")!.hasAttribute("data-open")).toBe(false);
    act(() => vi.advanceTimersByTime(5000));
    expect(store.get()).toHaveLength(0);
    expect(document.activeElement).toBe(before);
  });

  it("holds a toast while the pointer is on it", () => {
    vi.useFakeTimers();
    const store = createToasts();
    render(<Toaster store={store} />);
    act(() => void store.show("Gespeichert"));
    fireEvent.pointerEnter(screen.getByRole("status"));
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole("status")).toBeTruthy();
    fireEvent.pointerLeave(screen.getByRole("status"));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("TitleBar", () => {
  const controls = { maximized: false, minimize: vi.fn(), toggleMaximize: vi.fn(), close: vi.fn() };

  it("draws the window controls in the app's language", () => {
    render(
      <UwuLabels labels="en">
        <TitleBar brand={<Wordmark product="Mirror" />} controls={controls} />
      </UwuLabels>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(controls.close).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Maximize" })).toBeTruthy();
  });

  it("leaves out maximize for a window that cannot be maximized", () => {
    const toggleMaximize = vi.fn();
    const { container } = render(
      <UwuLabels labels="en">
        <TitleBar brand="x" controls={{ ...controls, toggleMaximize }} maximizable={false} />
      </UwuLabels>,
    );
    expect(screen.queryByRole("button", { name: "Maximize" })).toBeNull();
    expect(screen.getByRole("button", { name: "Minimize" })).toBeTruthy();
    fireEvent.doubleClick(container.querySelector("header")!);
    expect(toggleMaximize).not.toHaveBeenCalled();
  });

  it("stays away on macOS", () => {
    const { container } = render(<TitleBar brand="x" controls={controls} platform="mac" />);
    expect(container.innerHTML).toBe("");
  });

  it("detects the platform", () => {
    expect(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)")).toBe("mac");
    expect(detectPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("windows");
    expect(detectPlatform("Mozilla/5.0 (X11; Linux x86_64)")).toBe("linux");
  });
});

describe("Avatar", () => {
  it("keeps the initials and colour helpers stable", () => {
    expect(initials("Lorin Example")).toBe("LE");
    expect(initials("nyu@example.com")).toBe("NE");
    expect(avatarColor("a@example.com")).toBe(avatarColor("A@example.com"));
  });

  it("draws the same blob for the same seed, whatever the case", () => {
    const blob = (seed: string) =>
      render(<Avatar name="Nyu Cat" seed={seed} />).container.querySelector("svg")?.outerHTML;
    expect(blob("nyu@example.com")).toBeTruthy();
    expect(blob(" Nyu@Example.com")).toBe(blob("nyu@example.com"));
    expect(blob("mika@example.com")).not.toBe(blob("nyu@example.com"));
  });
});

describe("toast store", () => {
  it("keeps just the newest with max 1", () => {
    const store = createToasts({ max: 1 });
    store.show("a");
    store.show("b");
    expect(store.get().map((t) => t.message)).toEqual(["b"]);
  });
});

describe("CommandPalette", () => {
  // jsdom has no showModal(): the <dialog> stays closed, so role queries need `hidden: true`.
  function Harness({
    onSelect = () => {},
    onClose = () => {},
  }: {
    onSelect?: (id: string, m: boolean) => void;
    onClose?: () => void;
  }) {
    const [query, setQuery] = useState("");
    const row = (id: string, text: string, disabled?: boolean) => ({
      id,
      text,
      label: text,
      disabled,
      onSelect: ({ modifier }: { modifier: boolean }) => onSelect(id, modifier),
    });
    return (
      <CommandPalette
        open
        onClose={onClose}
        query={query}
        onQueryChange={setQuery}
        groups={[
          { id: "hosts", title: "Hosts", items: [row("off", "Alt", true), row("nas", "NAS"), row("pi", "Pi")] },
          { id: "actions", title: "Aktionen", items: [row("tab", "Neuer Tab", false)] },
        ]}
      />
    );
  }
  const active = () =>
    document.getElementById(screen.getByRole("combobox", { hidden: true }).getAttribute("aria-activedescendant")!);

  it("is a labelled combobox that starts on the first enabled row", () => {
    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "Befehle", hidden: true });
    expect(screen.getByRole("listbox", { hidden: true }).id).toBe(input.getAttribute("aria-controls"));
    expect(screen.getAllByRole("group", { hidden: true })[0]!.getAttribute("aria-labelledby")).toBeTruthy();
    expect(active()?.textContent).toBe("NAS");
    expect(active()?.getAttribute("aria-selected")).toBe("true");
  });

  it("moves with the arrows across groups, wraps and skips disabled rows", () => {
    render(<Harness />);
    const input = screen.getByRole("combobox", { hidden: true });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(active()?.textContent).toBe("Neuer Tab");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(active()?.textContent).toBe("NAS");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(active()?.textContent).toBe("Neuer Tab");
    fireEvent.keyDown(input, { key: "Home" });
    expect(active()?.textContent).toBe("NAS");
  });

  it("runs the active row on Enter, with the modifier on Ctrl+Enter and Ctrl+click", () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    const input = screen.getByRole("combobox", { hidden: true });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "End" });
    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
    fireEvent.click(screen.getByRole("option", { name: "Pi", hidden: true }), { metaKey: true });
    fireEvent.click(screen.getByRole("option", { name: "Alt", hidden: true }));
    expect(onSelect.mock.calls).toEqual([
      ["nas", false],
      ["tab", true],
      ["pi", true],
    ]);
  });

  it("filters while typing, starts again at the top and says when nothing matches", () => {
    render(<Harness />);
    const input = screen.getByRole("combobox", { hidden: true });
    fireEvent.keyDown(input, { key: "End" });
    fireEvent.change(input, { target: { value: "p" } });
    expect(screen.getAllByRole("option", { hidden: true }).map((o) => o.textContent)).toEqual(["Pi"]);
    expect(active()?.textContent).toBe("Pi");
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByText("Keine Treffer")).toBeTruthy();
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes on Escape (cancel) and on a click beside it", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const dialog = screen.getByRole("combobox", { hidden: true }).closest("dialog")!;
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("Tabs and Section", () => {
  it("renders link tabs as a nav: the browser keeps modified clicks, a plain click goes to onChange", () => {
    const onChange = vi.fn();
    render(
      <Tabs
        label="Einstellungen"
        value="a"
        onChange={onChange}
        tabs={[
          { id: "a", label: "Allgemein", href: "/settings/a" },
          { id: "b", label: "VPN & Proxy", href: "/settings/b" },
        ]}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Einstellungen" })).toBeTruthy();
    expect(screen.queryByRole("tablist")).toBeNull();
    const vpn = screen.getByRole("link", { name: "VPN & Proxy" });
    expect(vpn.getAttribute("href")).toBe("/settings/b");
    expect(screen.getByRole("link", { name: "Allgemein" }).getAttribute("aria-current")).toBe("page");
    expect(fireEvent.click(vpn, { ctrlKey: true })).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
    expect(fireEvent.click(vpn)).toBe(false);
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("ties tabs to panels and moves with the arrow keys, skipping disabled tabs", () => {
    function Harness() {
      const [tab, setTab] = useState<"a" | "b" | "c">("a");
      const id = useTabsId();
      return (
        <>
          <Tabs
            label="Teile"
            idPrefix={id}
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "a", label: "Konto" },
              { id: "b", label: "Geräte", disabled: true },
              { id: "c", label: "Protokoll" },
            ]}
          />
          <TabPanel idPrefix={id} tab={tab}>
            Inhalt {tab}
          </TabPanel>
        </>
      );
    }
    render(<Harness />);
    const first = screen.getByRole("tab", { name: "Konto" });
    expect(first.getAttribute("aria-selected")).toBe("true");
    expect(first.getAttribute("data-tab")).toBe("a");
    expect(first.tabIndex).toBe(0);
    expect(screen.getByRole("tabpanel", { name: "Konto" }).id).toBe(first.getAttribute("aria-controls"));

    fireEvent.keyDown(screen.getByRole("tablist", { name: "Teile" }), { key: "ArrowRight" });
    const last = screen.getByRole("tab", { name: "Protokoll" });
    expect(last.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(last);
    expect(first.tabIndex).toBe(-1);
    expect(screen.getByRole("tabpanel", { name: "Protokoll" }).textContent).toBe("Inhalt c");

    fireEvent.keyDown(screen.getByRole("tablist"), { key: "Home" });
    expect(first.getAttribute("aria-selected")).toBe("true");
  });

  it("names a section by its title", () => {
    render(
      <Section title="Anmeldung" lead="Wie du dich anmeldest." level={2}>
        <p>Inhalt</p>
      </Section>,
    );
    const region = screen.getByRole("region", { name: "Anmeldung" });
    expect(region.querySelector("h2")?.textContent).toBe("Anmeldung");
    expect(screen.getByText("Wie du dich anmeldest.")).toBeTruthy();
  });
});

describe("Receipts", () => {
  const receipt = {
    kind: "payment" as const,
    amount: 2600,
    currency: "EUR",
    payee: "Beispielhandel-Nord",
    method: "PayPal",
    transactionId: "TX-0001",
    date: "2026-12-12",
    invoice: true,
  };

  it("formats minor units by the currency's own decimals", () => {
    expect(formatAmount(2600, "EUR", "de-DE")).toBe("26,00 €");
    expect(formatAmount(1500, "JPY", "de-DE")).toBe("1.500 ¥");
    expect(formatAmount(-2600, "EUR", "de-DE", true)).toBe("-26,00 €");
    expect(formatAmount(-2600, "EUR", "de-DE")).toBe("26,00 €");
  });

  it("says amount, payee and method, copies the id and toggles business", () => {
    const business = vi.fn();
    const copy = vi.fn();
    render(
      <ReceiptCard receipt={receipt} locale="de-DE" onBusinessChange={business} onCopy={copy} invoiceHref="/r.pdf" />,
    );
    expect(screen.getByRole("heading").textContent).toBe("26,00 € an Beispielhandel-Nord · bezahlt per PayPal");
    fireEvent.click(screen.getByRole("button", { name: "Transaktions-ID kopieren" }));
    expect(copy).toHaveBeenCalledWith("TX-0001");
    const toggle = screen.getByRole("button", { name: "Geschäftlich" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(toggle);
    expect(business).toHaveBeenCalledWith(true);
    expect(screen.getByRole("link", { name: "Rechnung (PDF)" }).getAttribute("href")).toBe("/r.pdf");
  });

  it("marks a refund in words and with a plus sign", () => {
    render(<ReceiptRow receipt={{ ...receipt, kind: "refund", amount: -2600, business: true }} locale="de-DE" />);
    expect(screen.getByText(/Erstattet \+26,00/)).toBeTruthy();
    expect(screen.getByText("Erstattung")).toBeTruthy();
    expect(screen.getByText("Geschäftlich")).toBeTruthy();
  });

  it("names the month and its sum", () => {
    render(<ReceiptMonthHeader month="2026-12" total={12345} currency="EUR" locale="de-DE" />);
    expect(screen.getByRole("heading").textContent).toBe("Dezember 2026");
    expect(screen.getByText(/^Summe 123,45/)).toBeTruthy();
  });

  it("asks twice before deleting a business receipt", () => {
    const proto = HTMLDialogElement.prototype as { showModal?: () => void };
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    const confirm = vi.fn();
    render(<ReceiptDeleteDialog open onClose={() => {}} onConfirm={confirm} />);
    const dialog = document.querySelector("dialog")!;
    expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toContain("GoBD");
    fireEvent.click(screen.getByRole("button", { name: "Trotzdem löschen" }));
    const final = screen.getByRole("button", { name: "Endgültig in den Papierkorb (30 Tage)" });
    expect(final.hasAttribute("disabled")).toBe(true);
    const box = screen.getByRole("checkbox", { name: "Ich habe den Beleg anderweitig gesichert" });
    expect(document.activeElement).toBe(box);
    fireEvent.click(box);
    fireEvent.click(final);
    expect(confirm).toHaveBeenCalledOnce();
    delete proto.showModal;
  });
});
