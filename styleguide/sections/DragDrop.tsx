import { useRef, useState } from "react";
import {
  Badge,
  createToasts,
  cx,
  Icon,
  ICONS,
  startDrag,
  Toaster,
  useDragAutoScroll,
  useDropTarget,
  useFlip,
} from "../../src";
import { Code, Panel, Rules, Section, Sub } from "./ui";

const toasts = createToasts();

interface Mail {
  id: string;
  from: string;
  subject: string;
  folder: string;
}

const MAILS: Mail[] = [
  { id: "m1", from: "Ada Beispiel", subject: "Rechnung Dezember", folder: "inbox" },
  { id: "m2", from: "Shop Example", subject: "Deine Bestellung ist unterwegs", folder: "inbox" },
  { id: "m3", from: "Bob Muster", subject: "Treffen am Freitag?", folder: "inbox" },
  { id: "m4", from: "Newsletter", subject: "Neuigkeiten aus dem Dezember", folder: "inbox" },
];

interface Folder {
  id: string;
  name: string;
  path: string;
  depth: number;
  parent?: string;
  readOnly?: boolean;
}

const FOLDERS: Folder[] = [
  { id: "inbox", name: "Posteingang", path: "Posteingang", depth: 0 },
  { id: "archive", name: "Archiv", path: "Archiv", depth: 0 },
  { id: "2025", name: "2025", path: "Archiv/2025", depth: 1, parent: "archive" },
  { id: "orders", name: "Bestellungen", path: "Archiv/Bestellungen", depth: 1, parent: "archive" },
  { id: "shared", name: "Team (nur lesen)", path: "Team", depth: 0, readOnly: true },
];

interface Dragged {
  ids: string[];
  from: string;
}

function FolderRow({
  folder,
  unread,
  open,
  onToggle,
  onDrop,
}: {
  folder: Folder;
  unread: number;
  open?: boolean;
  onToggle?: () => void;
  onDrop: (drag: Dragged, folder: Folder) => void;
}) {
  const { props } = useDropTarget<Dragged, HTMLLIElement>({
    accepts: (drag) => !folder.readOnly && drag.from !== folder.id,
    onDrop: (drag) => onDrop(drag, folder),
    onSpringOpen: open === false ? onToggle : undefined,
  });
  return (
    <li
      {...props}
      className={cx(
        "flex h-9 items-center gap-2 rounded-xl pr-3 text-body text-ink/85",
        folder.depth ? "pl-9" : "pl-3",
      )}
    >
      {onToggle ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? `${folder.name} zuklappen` : `${folder.name} aufklappen`}
          className="-ml-1 grid size-6 place-items-center rounded-md focus-visible:shadow-focus focus-visible:outline-none"
        >
          <Icon icon={open ? ICONS.collapse : ICONS.expand} size="xs" />
        </button>
      ) : null}
      <Icon icon={folder.id === "inbox" ? ICONS.inbox : ICONS.folder} size="md" />
      <span className="min-w-0 flex-1 truncate">{folder.name}</span>
      <Badge count={unread} />
    </li>
  );
}

function Demo() {
  const [mails, setMails] = useState(MAILS);
  const [checked, setChecked] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const tree = useRef<HTMLUListElement>(null);
  const inbox = mails.filter((mail) => mail.folder === "inbox");
  useFlip(list, inbox.map((mail) => mail.id).join());
  useDragAutoScroll(tree);

  const move = (ids: string[], to: string) =>
    setMails((all) => all.map((mail) => (ids.includes(mail.id) ? { ...mail, folder: to } : mail)));

  const drop = (drag: Dragged, folder: Folder) => {
    move(drag.ids, folder.id);
    setChecked([]);
    const what = drag.ids.length === 1 ? "1 Mail" : `${drag.ids.length} Mails`;
    toasts.show(`${what} nach ${folder.path} verschoben`, {
      tone: "success",
      icon: <Icon icon={ICONS.move} size="md" />,
      action: { label: "Rückgängig", run: () => move(drag.ids, drag.from) },
    });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
      <ul ref={tree} aria-label="Ordner" className="flex max-h-72 flex-col gap-0.5 overflow-y-auto">
        {FOLDERS.filter((folder) => !folder.parent || open).map((folder) => (
          <FolderRow
            key={folder.id}
            folder={folder}
            unread={mails.filter((mail) => mail.folder === folder.id).length}
            open={folder.id === "archive" ? open : undefined}
            onToggle={folder.id === "archive" ? () => setOpen((value) => !value) : undefined}
            onDrop={drop}
          />
        ))}
      </ul>
      <ul ref={list} aria-label="Posteingang" className="flex min-h-40 flex-col gap-1">
        {inbox.map((mail) => {
          const on = checked.includes(mail.id);
          return (
            <li
              key={mail.id}
              data-uwu-flip={mail.id}
              draggable
              onDragStart={(event) => {
                const ids = on ? checked : [mail.id];
                startDrag(event, {
                  data: { ids, from: "inbox" } satisfies Dragged,
                  cards: ids.map((id) => {
                    const m = mails.find((x) => x.id === id)!;
                    return { title: m.from, detail: m.subject };
                  }),
                });
              }}
              className={cx(
                "flex items-center gap-3 rounded-2xl px-3 py-2.5",
                on ? "bg-accent-tint" : "hover:bg-accent-tint/45",
              )}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => setChecked((ids) => (on ? ids.filter((id) => id !== mail.id) : [...ids, mail.id]))}
                aria-label={`${mail.from} auswählen`}
                className="size-4 accent-[var(--uwu-accent-solid)]"
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body font-semibold">{mail.from}</span>
                <span className="truncate text-meta text-muted">{mail.subject}</span>
              </span>
            </li>
          );
        })}
        {inbox.length === 0 && (
          <li className="flex flex-1 items-center gap-3 px-3 text-meta text-muted">
            Alles einsortiert.
            <button
              type="button"
              onClick={() => setMails(MAILS)}
              className="rounded-md font-semibold text-accent-ink underline focus-visible:shadow-focus focus-visible:outline-none"
            >
              Zurücksetzen
            </button>
          </li>
        )}
      </ul>
      <Toaster store={toasts} />
    </div>
  );
}

/** The ghost as it looks mid-drag, drawn with the same classes, for looking at without dragging. */
function GhostPreview({ count }: { count: number }) {
  return (
    <div aria-hidden="true" className="relative h-28 w-72">
      <div className="uwu-drag-stack bottom-6! left-4!">
        <div className="uwu-drag-card">
          <span className="uwu-drag-title">Ada Beispiel</span>
          <span className="uwu-drag-detail">Rechnung Dezember</span>
        </div>
        {count > 1 && <div className="uwu-drag-card" data-back="1" />}
        {count > 2 && <div className="uwu-drag-card" data-back="2" />}
        {count > 1 && <span className="uwu-drag-count">{count}</span>}
      </div>
    </div>
  );
}

export function DragDrop() {
  return (
    <Section
      id="ziehen"
      title="Ziehen & Ablegen"
      lead="Mails, Dateien oder Einträge auf einen Ordner ziehen: Die Karte hängt am Zeiger und neigt sich mit der Bewegung, das Ziel leuchtet pink auf, beim Loslassen fliegt sie hinein und der Ordner federt kurz. Ziehen ist immer nur eine Abkürzung, jeder Weg geht auch mit der Tastatur."
    >
      <Panel>
        <Demo />
      </Panel>
      <Sub title="Die Karte">
        <Panel className="flex flex-wrap items-center gap-6">
          <GhostPreview count={1} />
          <GhostPreview count={3} />
        </Panel>
      </Sub>
      <Sub title="Ziele">
        <Panel>
          <p className="sr-only">
            Ein Ziel ist bereit, leuchtet pink, wenn die Karte darüber ist, oder wird ausgegraut, wenn es nichts
            annimmt.
          </p>
          {/* An illustration: the dimmed state is transient during a drag, like a disabled control. */}
          <ul aria-hidden="true" className="flex max-w-72 flex-col gap-0.5">
            <li className="flex h-9 items-center gap-2 rounded-xl px-3 text-body">
              <Icon icon={ICONS.folder} size="md" /> Bereit
            </li>
            <li data-uwu-drop="over" className="flex h-9 items-center gap-2 rounded-xl px-3 text-body">
              <Icon icon={ICONS.folder} size="md" /> Darüber
            </li>
            <li
              data-uwu-drop="blocked"
              aria-disabled="true"
              className="flex h-9 items-center gap-2 rounded-xl px-3 text-body"
            >
              <Icon icon={ICONS.folder} size="md" /> Nimmt nichts an
            </li>
          </ul>
        </Panel>
      </Sub>
      <Code>{`import { startDrag, useDropTarget, useDragAutoScroll, useFlip } from "@uwusuite/design";

// Zeile: startDrag im onDragStart, die Daten bleiben im Paket (nicht im DataTransfer).
<li draggable data-uwu-flip={id}
    onDragStart={(e) => startDrag(e, { data: { ids }, cards: [{ title: from, detail: subject }] })} />

// Ordner: accepts entscheidet über „darüber“ oder „nimmt nichts an“.
const { props } = useDropTarget({ accepts, onDrop, onSpringOpen: collapsed ? expand : undefined });
<div {...props} />

useDragAutoScroll(treeRef);              // Ordnerbaum scrollt an den Rändern
useFlip(listRef, ids.join());            // Liste rückt nach`}</Code>
      <Rules
        items={[
          [true, "Ungültige Ziele (gleicher Ordner, nur lesen, Konto-Wurzel) werden beim Ziehen ausgegraut."],
          [true, "Eingeklappte Ordner klappen nach 600 ms Verweilen auf, der Baum scrollt an den Rändern."],
          [true, "Nach dem Ablegen ein Toast mit „Rückgängig“; Fehler rollen zurück und melden sich."],
          [true, "Tastatur: „Verschieben nach …“ (V) mit Ordnerauswahl, Ansage über den Toast (role=status)."],
          [false, "Keine Daten aus dem DataTransfer vertrauen: andere Apps können denselben Typ anbieten."],
          [false, "Keine Bewegung bei reduzierter Bewegung: dann liegt alles sofort am Ziel."],
        ]}
      />
    </Section>
  );
}
