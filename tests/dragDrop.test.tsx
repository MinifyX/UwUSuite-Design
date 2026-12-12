import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { endDrag, startDrag, useDropTarget } from "../src/lib/dragDrop";

const root = document.documentElement;

/** jsdom has no DataTransfer; this is what startDrag and the targets touch. */
function transfer() {
  const data = new Map<string, string>();
  const types: string[] = [];
  return {
    types,
    dropEffect: "none",
    effectAllowed: "all",
    setData(type: string, value: string) {
      data.set(type, value);
      types.push(type);
    },
    getData: (type: string) => data.get(type) ?? "",
    setDragImage: vi.fn(),
  } as unknown as DataTransfer;
}

function Folder({ name, takes, onDrop }: { name: string; takes: boolean; onDrop: (ids: string[]) => void }) {
  const { props } = useDropTarget<string[]>({ accepts: () => takes, onDrop });
  return <div {...props}>{name}</div>;
}

afterEach(() => {
  endDrag();
  delete root.dataset.motion;
  document.body.innerHTML = "";
});

describe("drag and drop", () => {
  it("draws stacked cards with a count, hidden from screen readers", () => {
    root.dataset.motion = "reduced";
    const dt = transfer();
    startDrag(
      { dataTransfer: dt, clientX: 10, clientY: 20 },
      {
        data: ["t1", "t2", "t3"],
        cards: [{ title: "Ada", detail: "Hallo" }, { title: "Bob" }, { title: "Cy" }],
      },
    );
    const ghost = document.querySelector(".uwu-drag-ghost")!;
    expect(ghost.getAttribute("aria-hidden")).toBe("true");
    expect(ghost.querySelectorAll(".uwu-drag-card")).toHaveLength(3);
    expect(ghost.querySelector(".uwu-drag-count")?.textContent).toBe("3");
    expect(ghost.querySelector(".uwu-drag-title")?.textContent).toBe("Ada");
    expect(dt.setDragImage).toHaveBeenCalled();
    endDrag();
    expect(document.querySelector(".uwu-drag-ghost")).toBeNull();
  });

  it("dims targets that don't take the drag and hands the data to the one that does", () => {
    root.dataset.motion = "reduced";
    const dropped = vi.fn();
    const refused = vi.fn();
    render(
      <>
        <Folder name="Archiv" takes onDrop={dropped} />
        <Folder name="Geteilt" takes={false} onDrop={refused} />
      </>,
    );
    const archive = screen.getByText("Archiv");
    const shared = screen.getByText("Geteilt");
    expect(archive.dataset.uwuDrop).toBeUndefined();

    act(() =>
      startDrag({ dataTransfer: transfer(), clientX: 1, clientY: 1 }, { data: ["t1"], cards: [{ title: "A" }] }),
    );
    expect(archive.dataset.uwuDrop).toBe("ready");
    expect(shared.dataset.uwuDrop).toBe("blocked");

    fireEvent.dragOver(archive, { clientX: 5, clientY: 5, dataTransfer: transfer() });
    expect(archive.dataset.uwuDrop).toBe("over");

    fireEvent.drop(shared, { dataTransfer: transfer() });
    expect(refused).not.toHaveBeenCalled();
    fireEvent.drop(archive, { dataTransfer: transfer() });
    expect(dropped).toHaveBeenCalledWith(["t1"]);
    expect(archive.dataset.uwuDrop).toBeUndefined();
  });

  it("ignores drops that didn't start in the app", () => {
    const dropped = vi.fn();
    render(<Folder name="Archiv" takes onDrop={dropped} />);
    const dt = transfer();
    dt.setData("application/x-uwumail-threads", '["t9"]');
    fireEvent.drop(screen.getByText("Archiv"), { dataTransfer: dt });
    expect(dropped).not.toHaveBeenCalled();
  });

  it("opens a collapsed target after resting on it", () => {
    vi.useFakeTimers();
    const open = vi.fn();
    function Collapsed() {
      const { props } = useDropTarget<string[]>({ accepts: () => false, onDrop: () => {}, onSpringOpen: open });
      return <div {...props}>Bestellungen</div>;
    }
    render(<Collapsed />);
    act(() => startDrag({ dataTransfer: transfer(), clientX: 1, clientY: 1 }, { data: ["t1"], cards: [] }));
    fireEvent.dragOver(screen.getByText("Bestellungen"), { clientX: 5, clientY: 5, dataTransfer: transfer() });
    act(() => vi.advanceTimersByTime(599));
    expect(open).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(open).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});
