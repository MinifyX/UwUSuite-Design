import { useEffect, useRef, useState } from "react";
import { Button } from "../../src";
import { CURSORS, drawCursor, isAnimated, RAINBOW, TURN } from "../../cursors/draw.mjs";
import { Panel, Rules, Section, Sub } from "./ui";

const DOWNLOAD = "https://github.com/MinifyX/UwUSuite-Design/releases/latest/download/";
const SIZE = 64;
/** The sand runs, the hourglass has not flipped yet. */
const STILL = 24;

function Cursor({ name, running }: { name: string; running: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const draw = (step: number) => context.putImageData(new ImageData(drawCursor(name, SIZE, step), SIZE, SIZE), 0, 0);
    draw(STILL);
    if (!running || !isAnimated(name)) return;
    let step = STILL;
    const timer = setInterval(() => draw((step = (step + 1) % TURN)), 50);
    return () => clearInterval(timer);
  }, [name, running]);
  return <canvas ref={canvas} width={SIZE} height={SIZE} aria-hidden="true" />;
}

const reduced = () =>
  document.documentElement.dataset.motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Cursors() {
  const [running, setRunning] = useState(() => !reduced());
  return (
    <Section
      id="zeiger"
      title="Zeiger"
      lead="Dunkel mit hellem Rand, damit sie überall zu sehen sind. Farbe gibt es nur, wo sie etwas sagt: beim Warten rieselt bunter Sand durch eine Sanduhr, die sich danach umdreht."
    >
      <Panel className="flex flex-col gap-5">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {Object.entries(CURSORS).map(([name, { label }]) => (
            <li key={name} className="flex flex-col items-center gap-2 text-center text-meta">
              <span className="grid h-24 w-full place-items-center rounded-control bg-canvas">
                <Cursor name={name} running={running} />
              </span>
              {label}
            </li>
          ))}
        </ul>
        <Button className="self-start" onClick={() => setRunning((value) => !value)}>
          {running ? "Sanduhr anhalten" : "Sanduhr laufen lassen"}
        </Button>
      </Panel>
      <Sub title="Herunterladen">
        <Panel className="text-ui flex flex-col gap-3">
          <p>
            <a className="font-semibold text-accent-ink underline" href={`${DOWNLOAD}nyu-cursors-windows.zip`}>
              Für Windows 10 und 11
            </a>
            : entpacken, Rechtsklick auf install.inf, „Installieren“, danach in den Mauseinstellungen das Schema „Nyu“
            wählen.
          </p>
          <p>
            <a className="font-semibold text-accent-ink underline" href={`${DOWNLOAD}nyu-cursors-macos.zip`}>
              Für macOS
            </a>
            : macOS lässt eigene Zeiger nur mit dem freien Programm Mousecape zu. Die Datei nyu.cape damit öffnen und
            anwenden.
          </p>
        </Panel>
      </Sub>
      <Rules
        items={[
          [true, `Regenbogen aus ${RAINBOW.length} Farben, nur klein: Sand, Fragezeichen, Ort, Person.`],
          [true, "Jeder Zeiger ist auch ohne Farbe an der Form zu erkennen."],
          [true, "Apps nutzen die CSS-Namen (pointer, text, wait …) und bekommen, was eingerichtet ist."],
          [false, "Keine eigenen Zeiger in Apps, keine Schweife, kein Leuchten, keine Nyu am Zeiger."],
        ]}
      />
    </Section>
  );
}
