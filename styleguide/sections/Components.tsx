import { Smartphone } from "lucide-react";
import { useRef, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  createToasts,
  Dialog,
  EmptyState,
  Field,
  Hint,
  ICONS,
  keepKaomojiTogether,
  IconButton,
  Menu,
  NavIndicator,
  Nyu,
  NyuScene,
  Pill,
  ProgressBar,
  revealFrom,
  ResizeHandle,
  PresetBar,
  type PresetState,
  Segmented,
  Section as PageSection,
  Select,
  SettingRow,
  StatTile,
  StatusLine,
  Switch,
  TabPanel,
  Tabs,
  Tag,
  TextInput,
  Toaster,
  Toggle,
  Tooltip,
  UploadButton,
  type UploadStatus,
  useTabsId,
} from "../../src";
import { Receipts } from "./Receipts";
import { Panel, Rules, Section, Sub } from "./ui";

const SERVER_TABS = [
  ["allgemein", "Allgemein"],
  ["warteschlange", "Warteschlange"],
  ["domains", "Domains"],
  ["spam", "Spamfilter"],
  ["protokolle", "Protokolle"],
  ["backup", "Backups"],
  ["updates", "Updates"],
  ["vpn", "VPN & Proxy"],
] as const;

const toasts = createToasts();

export function Components() {
  const [airplay, setAirplay] = useState(true);
  const [tone, setTone] = useState<"playful" | "neutral">("playful");
  const [preset, setPreset] = useState<PresetState>("custom");
  const [filter, setFilter] = useState("alle");
  const [dialog, setDialog] = useState<"none" | "form" | "warning" | "three" | "own">("none");
  const [column, setColumn] = useState(200);
  const [name, setName] = useState("Wohnzimmer");
  const [tab, setTab] = useState<"konto" | "geraete" | "protokoll">("konto");
  const [view, setView] = useState<"alle" | "offen">("alle");
  const [serverTab, setServerTab] = useState("allgemein");
  const tabsId = useTabsId();

  return (
    <Section
      id="komponenten"
      title="Komponenten"
      lead="Die Bausteine aus UwUMail, ergänzt um Karten, Einstellungszeilen, Hinweise und Status aus UwUMirror. Alle sind mit Tastatur bedienbar, haben Namen für Screenreader und kommen ohne Hex-Werte aus."
    >
      <Sub title="Buttons">
        <Panel className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" icon={ICONS.send}>
              Senden
            </Button>
            <Button>Abbrechen</Button>
            <Button variant="ghost" icon={ICONS.refresh}>
              Neu laden
            </Button>
            <Button variant="danger" icon={ICONS.delete}>
              Löschen
            </Button>
            <Button variant="primary" busy>
              Speichert
            </Button>
            <Button disabled>Gesperrt</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" variant="primary">
              Klein
            </Button>
            <Button size="md" variant="primary">
              Mittel
            </Button>
            <Button size="lg" variant="primary">
              Groß
            </Button>
            <IconButton icon={ICONS.settings} label="Einstellungen" />
            <IconButton icon={ICONS.favorite} label="Merken" active />
            <IconButton icon={ICONS.more} label="Mehr" size="sm" />
          </div>
        </Panel>
      </Sub>
      <Sub title="Eingaben">
        <Panel className="grid gap-5 sm:grid-cols-2">
          <Field label="Name im Netzwerk" hint="So sieht dich dein iPhone.">
            {(id, note) => (
              <TextInput id={id} aria-describedby={note} value={name} onChange={(e) => setName(e.target.value)} />
            )}
          </Field>
          <Field label="Port" error="Nur Zahlen von 1 bis 65535.">
            {(id, note) => <TextInput id={id} aria-describedby={note} aria-invalid defaultValue="70x0" />}
          </Field>
          <Field label="Sprache">
            {(id) => (
              <Select id={id} defaultValue="system">
                <option value="system">Wie das System</option>
                <option value="de">Deutsch</option>
                <option value="en">English</option>
              </Select>
            )}
          </Field>
          <div className="flex flex-col gap-4">
            <Toggle
              checked={airplay}
              onChange={setAirplay}
              label="AirPlay"
              description="iPhones und Macs können spiegeln."
            />
            <Segmented
              label="Ton"
              value={tone}
              onChange={setTone}
              options={[
                { value: "playful", label: "Verspielt" },
                { value: "neutral", label: "Neutral" },
              ]}
            />
            <Segmented
              label="Server, während die Anmeldung läuft"
              value="cloud"
              onChange={() => {}}
              disabled
              options={[
                { value: "cloud", label: "UwU Cloud" },
                { value: "own", label: "Eigener Server" },
              ]}
            />
            <Segmented
              label="Qualität"
              describedBy="sg-quality-hint"
              value="auto"
              onChange={() => {}}
              options={[
                { value: "auto", label: "Auto" },
                { value: "high", label: "Hoch" },
                { value: "4k", label: "4K", disabled: true },
              ]}
            />
            <p id="sg-quality-hint" className="-mt-2 text-meta text-muted">
              4K braucht eine schnellere Verbindung.
            </p>
            <PresetBar
              label="Voreinstellung für Kontakte"
              value={preset}
              onChange={setPreset}
              descriptions={{
                off: "Alles aus: keine Erinnerungen, keine Vorschläge, keine KI.",
                balanced: "Ausgewogen: Erinnerungen und Vorschläge an, Chats nur lokal ausgewertet.",
                on: "Alles an: alle Erinnerungen, Vorschläge und Auswertungen.",
                custom: "Eigene: einzeln eingestellt. Ein Klick auf eine Voreinstellung setzt alles neu.",
              }}
            />
            <PresetBar
              fill
              label="Voreinstellung für UwUMail (Handy)"
              labels={{ off: "Ruhig" }}
              value="balanced"
              onChange={() => {}}
            />
          </div>
        </Panel>
      </Sub>
      <Sub title="Pillen, Zähler, Etiketten, Personen">
        <Panel className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {["alle", "ungelesen", "markiert"].map((value) => (
              <Pill
                key={value}
                active={filter === value}
                count={value === "ungelesen" ? 12 : undefined}
                onClick={() => setFilter(value)}
              >
                {value[0]!.toUpperCase() + value.slice(1)}
              </Pill>
            ))}
            <Badge count={3} />
            <Badge count={1500} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tag>Neutral</Tag>
            <Tag tone="pink">Beta</Tag>
            <Tag tone="success">Bereit</Tag>
            <Tag tone="warning">Prüfen</Tag>
            <Tag tone="danger">Abgelaufen</Tag>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              "nyu@example.com",
              "ada@example.com",
              "kim@example.org",
              "max@example.net",
              "jo@example.com",
              "sam@example.org",
            ].map((seed) => (
              <Avatar key={seed} name={seed} seed={seed} />
            ))}
            <Avatar name="Nyu" size="lg" />
            <Avatar name="Nyu" size="sm" />
          </div>
        </Panel>
      </Sub>
      <Sub title="Karten, Einstellungen, Hinweise, Status">
        <div className="grid gap-3 sm:grid-cols-2">
          <Card
            icon={Smartphone}
            title="iPhone, iPad und Mac"
            subtitle="Über AirPlay im selben Netzwerk"
            aside={<Switch checked={airplay} onChange={setAirplay} label="AirPlay" />}
          >
            <StatusLine state={airplay ? "online" : "offline"}>
              {airplay ? `Bereit als „${name}“` : "AirPlay ist aus"}
            </StatusLine>
            <StatusLine state="connecting">Verbinde mit „Pixel 8“ …</StatusLine>
            <StatusLine state="error">Die Firewall blockiert Port 7000.</StatusLine>
            <StatusLine state="danger">Der Spamfilter läuft nicht.</StatusLine>
            <Hint tone="warning">Für Ton fehlt FFmpeg. Bild geht trotzdem.</Hint>
          </Card>
          <Card title="Darstellung">
            <div>
              <SettingRow label="Design" description="Folgt dem System, wenn du nichts wählst.">
                <Segmented
                  label="Design"
                  value="system"
                  onChange={() => {}}
                  options={[
                    { value: "system", label: "System" },
                    { value: "light", label: "Hell" },
                    { value: "dark", label: "Dunkel" },
                  ]}
                />
              </SettingRow>
              <SettingRow label="Codes löschen" description="Auf dem Handy steht die Auswahl darunter." stack>
                <Segmented
                  label="Codes löschen"
                  value="7"
                  onChange={() => {}}
                  className="w-full"
                  options={[
                    { value: "1", label: "Nach 1 Tag" },
                    { value: "7", label: "Nach 7 Tagen" },
                    { value: "never", label: "Nie" },
                  ]}
                />
              </SettingRow>
              <SettingRow label="Animationen" description="Bewegung beim Öffnen und Schließen." wrap={false}>
                {({ id, describedBy }) => <Switch id={id} describedBy={describedBy} checked onChange={() => {}} />}
              </SettingRow>
              <SettingRow label="Töne" description="Gibt es erst mit FFmpeg." wrap={false} disabled>
                {({ id, describedBy }) => (
                  <Switch id={id} describedBy={describedBy} checked={false} onChange={() => {}} disabled />
                )}
              </SettingRow>
            </div>
            <Hint>Gilt nur für dieses Gerät.</Hint>
          </Card>
        </div>
      </Sub>
      <Sub title="Tabs und Abschnitte">
        <Panel className="flex flex-col gap-4">
          <Tabs
            label="Einstellungen"
            idPrefix={tabsId}
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "konto", label: "Konto" },
              { id: "geraete", label: "Geräte", extra: <Badge count={2} /> },
              { id: "protokoll", label: "Protokoll", disabled: true },
            ]}
          />
          <p className="text-meta text-muted">
            Viele Tabs bleiben eine Zeile, die waagerecht scrollt und am Rand ausblendet. Mit <code>href</code> werden
            es Links (Unterseiten):
          </p>
          <Tabs
            label="Server"
            value={serverTab}
            onChange={setServerTab}
            className="max-w-[420px]"
            tabs={SERVER_TABS.map(([id, label]) => ({ id, label, href: `#server-${id}` }))}
          />
          <TabPanel idPrefix={tabsId} tab={tab}>
            <PageSection
              title="Anmeldung"
              lead="Wie du dich bei nyu@example.com anmeldest."
              actions={<Button size="sm">Ändern</Button>}
            >
              <Hint>Passkey und Passwort sind eingerichtet.</Hint>
            </PageSection>
          </TabPanel>
          <Tabs
            label="Ansicht"
            variant="segmented"
            value={view}
            onChange={setView}
            tabs={[
              { id: "alle", label: "Alle" },
              { id: "offen", label: "Offen", extra: <Badge count={4} /> },
            ]}
          />
        </Panel>
      </Sub>
      <Sub title="Fortschritt und Kennzahlen">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile icon={ICONS.mail} label="Postfächer" value={42} />
          <StatTile icon={ICONS.drive} label="Speicher" value="9,4 von 10 GB" tone="danger" note="Fast voll.">
            <ProgressBar share={0.94} kind="usage" />
          </StatTile>
          <Card title="Umzug von „Altmail“">
            <ProgressBar share={0.6} label="Umzug" />
            <p className="text-meta text-muted">1.200 von 2.000 Mails</p>
          </Card>
        </div>
      </Sub>
      <Sub title="Hochladen">
        <Panel className="flex flex-wrap items-center gap-4">
          <UploadDemo />
          <UploadButton status="error" error="Zu groß (max. 25 MB)" onFiles={() => {}} />
        </Panel>
      </Sub>
      <Sub title="Bewegung">
        <MotionDemo />
      </Sub>
      <Sub title="Spaltenbreite">
        <Panel className="flex h-32 overflow-hidden p-0">
          <div ref={(el) => el?.style.setProperty("width", `${column}px`)} className="shrink-0 bg-canvas p-3 text-meta">
            Ordner ({column} px)
          </div>
          <ResizeHandle
            label="Breite der Ordner"
            width={column}
            min={140}
            max={320}
            onResize={setColumn}
            onReset={() => setColumn(200)}
          />
          <div className="min-w-0 flex-1 p-3 text-meta text-muted">
            Ziehen, oder mit ← → (Umschalt für große Schritte), Pos1, Ende; Enter oder Doppelklick setzt zurück.
          </div>
        </Panel>
      </Sub>
      <Sub title="Menü, Dialog, Toast, Tooltip">
        <Panel className="flex flex-wrap items-center gap-3">
          <Menu
            trigger={({ toggle, ...props }) => (
              <Button icon={ICONS.more} onClick={toggle} {...props}>
                Menü
              </Button>
            )}
            items={[
              { label: "Umbenennen", icon: ICONS.edit, onSelect: () => toasts.show("Umbenannt") },
              { label: "Kopieren", icon: ICONS.copy, onSelect: () => toasts.show("Kopiert", { tone: "success" }) },
              "separator",
              { label: "Löschen", icon: ICONS.delete, danger: true, onSelect: () => setDialog("warning") },
            ]}
          />
          <Menu
            trigger={({ toggle, ...props }) => (
              <Button icon={ICONS.ai} onClick={toggle} {...props}>
                Menü mit Abschnitten
              </Button>
            )}
            items={[
              { label: "Entwurf schreiben", icon: ICONS.ai, onSelect: () => {} },
              { heading: "Umschreiben" },
              ...["Kürzer", "Länger", "Freundlicher", "Förmlicher", "Lockerer", "Einfacher", "Übersetzen"].map(
                (label) => ({ label, icon: ICONS.rewrite, onSelect: () => {} }),
              ),
              { label: "Korrekturlesen", icon: ICONS.proofread, onSelect: () => {} },
              { heading: "Mehr" },
              { label: "Anpassen …", icon: ICONS.adjust, onSelect: () => {} },
            ]}
          />
          <Button onClick={() => setDialog("form")}>Dialog</Button>
          <Button onClick={() => setDialog("three")}>Dialog mit drei Buttons</Button>
          <Button onClick={() => setDialog("own")}>Dialog mit eigener Überschrift</Button>
          <Button
            onClick={() =>
              toasts.show("Nachricht gesendet ✉︎ ~", { tone: "success", action: { label: "Rückgängig", run: () => {} } })
            }
          >
            Toast
          </Button>
          <Button
            onClick={() =>
              toasts.show(keepKaomojiTogether("Nicht gesendet (╥﹏╥) Der Server sagt: Passwort falsch."), {
                tone: "error",
              })
            }
          >
            Fehler-Toast
          </Button>
          <Button
            onClick={() =>
              [
                "Entwurf gespeichert",
                "Kontakt angelegt",
                "Termin verschoben",
                "Filter aktiv",
                "Ordner geleert",
              ].forEach((text) => toasts.show(text, { tone: "success" }))
            }
          >
            Fünf Toasts
          </Button>
          <Button onClick={() => toasts.show("Link kopiert", { tone: "success" })}>Gleicher Toast</Button>
          <span className="text-meta">
            Absender:{" "}
            <Tooltip content="nyu@example.com">
              <strong>Nyu</strong>
            </Tooltip>
          </span>
          <Tooltip content="Einstellungen" wrapsControl side="right">
            <IconButton icon={ICONS.settings} label="Einstellungen" title="" />
          </Tooltip>
          <details className="uwu-disclosure text-meta">
            <summary className="font-semibold">Abweichende Signatur</summary>
            <label className="mt-2 flex items-center gap-2">
              <input type="checkbox" defaultChecked /> Gilt für nyu@example.com
            </label>
          </details>
        </Panel>
        <Dialog
          open={dialog === "form"}
          onClose={() => setDialog("none")}
          title="Handy koppeln"
          footer={
            <>
              <Button onClick={() => setDialog("none")}>Abbrechen</Button>
              <Button variant="primary" onClick={() => setDialog("none")}>
                Koppeln
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4 px-6 pb-4">
            <p className="text-body text-muted">
              Öffne auf dem Handy die Entwickleroptionen und tippe auf „Über QR-Code koppeln“.
            </p>
            <Field label="Kopplungscode">
              {(id) => <TextInput id={id} inputMode="numeric" placeholder="123456" />}
            </Field>
          </div>
        </Dialog>
        <Dialog
          open={dialog === "warning"}
          onClose={() => setDialog("none")}
          title="Wirklich löschen?"
          width="sm"
          tone="warning"
          footer={
            <>
              <Button onClick={() => setDialog("none")}>Behalten</Button>
              <Button variant="danger" onClick={() => setDialog("none")}>
                Löschen
              </Button>
            </>
          }
        >
          <p className="px-6 pb-4 text-body text-muted">
            „Wohnzimmer“ wird auf allen Geräten gelöscht. Das lässt sich nicht rückgängig machen.
          </p>
        </Dialog>
        <Dialog
          open={dialog === "three"}
          onClose={() => setDialog("none")}
          title="Eintrag verschieben"
          footer={
            <>
              <Button onClick={() => setDialog("none")}>Abbrechen</Button>
              <Button onClick={() => setDialog("none")}>Kopie behalten</Button>
              <Button variant="primary" onClick={() => setDialog("none")}>
                Verschieben
              </Button>
            </>
          }
        >
          <p className="px-6 pb-4 text-body text-muted">
            Auf dem Handy teilen sich die Buttons die Zeile. Was nicht passt, bekommt eine eigene Zeile in voller
            Breite, der Haupt-Button steht zuletzt.
          </p>
        </Dialog>
        <Dialog
          open={dialog === "own"}
          onClose={() => setDialog("none")}
          labelledBy="sg-own-title"
          width="sm"
          footer={
            <Button variant="primary" onClick={() => setDialog("none")}>
              Weiter
            </Button>
          }
        >
          <div className="flex flex-col items-center gap-2 px-6 pt-6 pb-4 text-center">
            <Nyu pose="jubelt" size={96} />
            <h2 id="sg-own-title" className="text-section font-bold">
              Alles eingerichtet
            </h2>
            <p className="text-body text-muted">Ohne Titelzeile benennt die eigene Überschrift den Dialog.</p>
          </div>
        </Dialog>
        <Toaster store={toasts} />
      </Sub>
      <Receipts />
      <Sub title="Leerer Zustand">
        <Panel>
          <EmptyState
            art={<NyuScene name="inbox" />}
            title={keepKaomojiTogether("Posteingang leer! Zeit für einen Tee (っ˘ω˘ς)")}
            body="Neue Mails tauchen hier von selbst auf."
            action={<Button size="sm">Ordner wechseln</Button>}
          />
        </Panel>
      </Sub>
      <Rules
        items={[
          [true, "Ein primärer Button pro Ansicht. Er trägt die Aktion, für die die Ansicht da ist."],
          [true, "Buttons sind Pillen (rounded-full), Eingaben 10 px, Karten 16 px, Dialoge 22 px."],
          [true, "Schatten nur für das, was schwebt: Menüs, Dialoge, Toasts, Popover. Karten haben eine Haarlinie."],
          [true, "Löschen fragt in einem kleinen Warn-Dialog nach. Der Button sagt das Verb („Löschen“), nicht „OK“."],
          [false, "Keine eigenen Varianten pro App. Fehlt eine, kommt sie ins Paket."],
          [false, "Kein Kaomoji in Buttons, die etwas mit Daten tun (Löschen, Senden, Speichern)."],
        ]}
      />
    </Section>
  );
}

const DEMO_PAGES = [
  { id: "start", label: "Start", stats: [12480, 318, 27] },
  { id: "aufgaben", label: "Aufgaben", stats: [5, 2, 14] },
  { id: "nachrichten", label: "Nachrichten", stats: [96, 3, 1204] },
] as const;

/** The four effects together: reveal, sliding pill, page change with stagger, numbers counting up. */
function MotionDemo() {
  const [page, setPage] = useState<(typeof DEMO_PAGES)[number]["id"]>("start");
  const frame = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLSpanElement>(null);
  const current = DEMO_PAGES.find((p) => p.id === page)!;
  return (
    <div className="flex flex-col gap-3">
      <div ref={frame} className="flex min-h-56 overflow-hidden rounded-card border border-hairline bg-canvas">
        <nav
          aria-label="Beispiel-Navigation"
          className="flex w-40 shrink-0 flex-col gap-1 border-r border-hairline p-2"
        >
          <span ref={logo} className="mb-2 px-2.5 py-1 font-bold text-accent-ink">
            uwu
          </span>
          <NavIndicator />
          {DEMO_PAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-current={p.id === page ? "page" : undefined}
              onClick={() => setPage(p.id)}
              className="rounded-control px-2.5 py-1.5 text-left text-meta aria-[current=page]:font-semibold aria-[current=page]:text-accent-ink"
            >
              {p.label}
            </button>
          ))}
        </nav>
        <div key={page} className="uwu-page min-w-0 flex-1 p-4">
          <h4 className="mb-3 text-title font-bold">{current.label}</h4>
          <div className="uwu-stagger grid gap-3 sm:grid-cols-3">
            <StatTile icon={ICONS.mail} label="Gesamt" value={current.stats[0]} />
            <StatTile icon={ICONS.inbox} label="Offen" value={current.stats[1]} />
            <StatTile icon={ICONS.archive} label="Erledigt" value={current.stats[2]}>
              <ProgressBar share={current.stats[2] / (current.stats[2] + current.stats[1])} />
            </StatTile>
          </div>
        </div>
      </div>
      <div>
        <Button onClick={() => frame.current && revealFrom(frame.current, logo.current)}>Aufdecken</Button>
      </div>
    </div>
  );
}

/** Pretends to upload whatever is dropped: 2 s of progress, then done; a click picks again. */
function UploadDemo() {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [name, setName] = useState("");
  const timer = useRef<number>(undefined);
  const start = (files: File[]) => {
    window.clearInterval(timer.current);
    setName(files[0]!.name);
    setProgress(0);
    setStatus("uploading");
    let p = 0;
    timer.current = window.setInterval(() => {
      p = Math.min(1, p + 0.1);
      setProgress(p);
      if (p >= 1) {
        window.clearInterval(timer.current);
        setStatus("done");
      }
    }, 200);
  };
  return <UploadButton status={status} progress={progress} fileName={name} onFiles={start} />;
}
