import { NYU_APP_POSES, NYU_POSES, NYU_SCENES, Nyu, NyuScene, type NyuSceneName } from "../../src";
import { Code, Panel, Rules, Section, Sub } from "./ui";

/** Planned for UwUFiles, not painted yet (docs/nyu.md). */
const NOT_PAINTED = "ordner";

export function NyuSection() {
  return (
    <Section
      id="nyu"
      title="Nyu"
      lead="Nyu ist das Maskottchen: ein Chibi-Katzenmädchen mit rosa Haaren, lila Schleife und braunem Hoodie, gemalt, mit weißem Stickerrand. Das Paket kennt nur die Namen der Posen; Apps melden die Bilder einmal beim Start an."
    >
      <Code>{`import { setNyuPoses, NyuScene } from "@uwusuite/design";
import { UWU_POSEN } from "@minifyx/nyu/uwu"; // eigenes Paket, mit Token

setNyuPoses(UWU_POSEN, { app: "brief" }); // einmal beim Start

<EmptyState art={<NyuScene name="inbox" />} title="Posteingang leer" />`}</Code>
      <Sub title="Posen">
        <Panel className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-4">
          {NYU_POSES.filter((pose) => pose !== NOT_PAINTED).map((pose) => (
            <figure key={pose} className="flex flex-col items-center gap-1 text-center">
              <Nyu pose={pose} size={96} />
              <figcaption className="text-caption text-muted">{pose}</figcaption>
            </figure>
          ))}
        </Panel>
      </Sub>
      <Sub title="Requisit je App (Willkommen, Einrichtung, Über)">
        <div className="flex flex-wrap gap-2">
          {Object.entries(NYU_APP_POSES).map(([app, pose]) => (
            <span key={app} className="rounded-full border border-hairline bg-surface px-3 py-1 text-meta">
              {app} · <code>{pose}</code>
            </span>
          ))}
        </div>
      </Sub>
      <Sub title="Szenen">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
          {(Object.keys(NYU_SCENES) as NyuSceneName[]).map((name) => (
            <div key={name} className="flex items-center gap-2 rounded-xl border border-hairline bg-surface p-2">
              <NyuScene name={name} size={40} />
              <span className="text-meta">
                <code>{name}</code>
                <br />
                <span className="text-muted">{NYU_SCENES[name] ?? "kein Nyu"}</span>
              </span>
            </div>
          ))}
        </div>
      </Sub>
      <Rules
        items={[
          [
            true,
            "Leere Zustände, Willkommen, Abschied, längeres Warten (NyuBusy) und leichte Fehler: offline, keine Treffer, keine Vorschau.",
          ],
          [true, "Im leeren Zustand 240 px breit, kompakt 150 px. Neben einem Titel ist sie Schmuck (alt leer)."],
          [
            true,
            'Hüpfen (motion="hop") nur bei echten Ereignissen, Schweben ("bob") nur beim Warten. Bei „Animationen aus“ steht sie still.',
          ],
          [
            false,
            "Kein Nyu bei echten Fehlern: Laden fehlgeschlagen, Sicherheit, Datenverlust. Dort nur Text und Icon (loadError zeigt nichts).",
          ],
          [
            false,
            "Nie umfärben, spiegeln, verzerren, beschneiden oder ohne Stickerrand zeigen. Nicht als Button-Icon, nicht in der Titelleiste.",
          ],
          [
            false,
            "Die Bilder gehören MinifyX. Sie sind hier zu sehen, stehen aber nicht unter der MIT-Lizenz und gehören nicht in andere Produkte.",
          ],
        ]}
      />
    </Section>
  );
}
