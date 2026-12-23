# Nyu

Nyu is the mascot of MinifyX and the UwUSuite: a chibi catgirl with pink hair, a lilac bow, a
brown hoodie with a heart and a pink tail. Painted, never vector, always with a white sticker
edge, so she looks the same on light and dark ground.

## Where the pictures live

The painted poses are made in the repo `MinifyX/Nyu` (`@minifyx/nyu`, installed from Git). The
repo is public since 2026-12-23 so it can be viewed and the official apps can fetch the poses at build
time, but Nyu is **not** free to use: all rights reserved, Nyu is a mark of MinifyX and **not** under
the MIT licence ([brand.md](brand.md)). Her [LICENSE](https://github.com/MinifyX/Nyu/blob/main/LICENSE)
allows viewing and building the official MinifyX apps only; using Nyu in your own projects (apps,
sites, videos, avatars, merch), changing or tracing her, or training AI on her needs written permission. No token is needed to fetch them. Copies of the
finished poses are in `styleguide/public/nyu/`, for the styleguide (Lorin approved this on
2026-12-22). App repos never commit the poses: builds get them from the Nyu repo.

This package's tarball doesn't contain them. It knows only their names and draws whatever the app
registers once at start:

```tsx
import { setNyuPoses } from "@uwusuite/design";
import { UWU_POSEN } from "@minifyx/nyu/uwu";

setNyuPoses(UWU_POSEN, { app: "brief" }); // the app's prop pose, see below
```

A build that doesn't bundle the package, such as the UwUMail server built from its public
(AGPL) source, loads them at run time instead. The official image copies the Nyu repo's `assets/`
(with `uwu.json`) into a served folder in its CI; a build without that folder shows no Nyu
at all, no outlines and no broken images:

```tsx
loadNyuPoses("/nyu/", { app: "brief" }); // before the first render, no await needed
```

Without registration every `<Nyu>` is a labelled dashed outline, so a missing `setNyuPoses()` is
easy to spot (`missing: "none"` in `setNyuPoses` turns that off). The rig (WebGL, tracking,
Live2D) stays in the Nyu repo and never comes into the apps.

Builds get the poses with the composite action `nyu-assets`, no token or `NYU_TOKEN` secret
needed (`token` stays as an optional input). If the fetch fails the folder stays empty and the build
has no Nyu; `require: true` fails the build instead, which release builds should set:

```yaml
- uses: MinifyX/UwUSuite-Design/.github/actions/nyu-assets@vX.Y.Z
  with:
    path: dist/nyu
    require: true
```

## Parts

| Part                                                      | Use                                                                                                  |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `<Nyu pose="froh" size={96} />`                           | One pose. Without `size` her size comes from CSS. `alt` is empty by default. `motion`: `bob`, `hop`. |
| `<NyuScene name="offline" />`                             | A state by name (table below). Renders nothing for `loadError`.                                      |
| `<NyuBusy label="Verbinde …" />`                          | A longer wait: `wartet`, floating, with a polite status line. Show via `useDelayedVisible`.          |
| `NYU_POSES`, `NYU_SCENES`, `NYU_APP_POSES`, `scenePose()` | The catalogue, for tests and settings pages.                                                         |

In `EmptyState`, put the scene in `art`: 240 px wide, 150 px with `compact`.

## Poses

Moods: `froh`, `jubelt`, `glitzer`, `zwinkert`, `winkt`, `zeigt`, `guckt`, `lupe`, `wartet`,
`muede`, `schlaeft`, `traurig`, `erschrocken`.

One pose per app with its prop, for welcome, onboarding and the about dialog (`app` in
`setNyuPoses`):

| App            | Pose      | App            | Pose          |
| -------------- | --------- | -------------- | ------------- |
| UwUSuite       | `box`     | UwUSSH         | `terminal`    |
| UwUMail        | `brief`   | UwURDP         | `monitor`     |
| UwUMirror      | `spiegel` | UwUAuth        | `ausweis`     |
| UwUNotes       | `notiz`   | UwUStatus      | `lampe`       |
| UwULock        | `schloss` | UwUFiles       | `ordner`      |
| UwUPulse       | `herz`    | UwUDocs        | `ordner`      |
| UwUKeygen      | `laser`   | UwUMail-Server | `briefkasten` |
| UwULock-Server | `tresor`  |                |               |

Event poses for cameos (short scenes when something happens, e.g. UwUMail): `weihnacht`
(letter + Santa hat, December), `party` (party hat + confetti: birthday, New Year), `nacht`
(nightcap, moon: late at night), `verschickt` (paper-plane letter: sent), `papierkorb` (letter
into the bin: trashed, deleted), `freund` (letter with hearts: mail from a contact), `kamera`
(instant camera: photos attached).

## Scenes

| Scene                                                                                  | Pose                            |
| -------------------------------------------------------------------------------------- | ------------------------------- |
| `welcome`, `about`, `keys`, `vault`, `pair`, `invite`, `family`, `letter`, `noAccount` | the app's prop pose             |
| `goodbye`                                                                              | `winkt`                         |
| `done`                                                                                 | `jubelt`                        |
| `happy` · `sparkle` · `uwu`                                                            | `froh` · `glitzer` · `zwinkert` |
| `pick`, `files`, `addons`                                                              | `zeigt`                         |
| `puzzled`, `noPreview`                                                                 | `guckt`                         |
| `search`, `noResults`                                                                  | `lupe`                          |
| `connecting`, `waiting`, `startup`                                                     | `wartet`                        |
| `sleepy`, `emptyFolder`                                                                | `muede`                         |
| `empty`, `inbox`                                                                       | `schlaeft`                      |
| `sad`, `offline`                                                                       | `traurig`                       |
| `design` · `assist` (onboarding)                                                       | `glitzer` · `zeigt`             |
| `conflict`                                                                             | `erschrocken`                   |
| `loadError`                                                                            | **none**                        |

## Rules

- Nyu shows up in empty states, welcome and goodbye, longer waits and light errors (offline, no
  results, no preview). **Never for real errors** (loading failed, security, data loss): there it
  is text and an icon only.
- `hop` only for a real event (new mail), `bob` only while waiting. Both stop with
  `data-motion="reduced"`.
- Never recolour, mirror, squash or crop her, never without the sticker edge, never as a button
  icon or in the title bar (the wordmark carries the app icon's symbol since 2.0).
- Nyu appears by name only in the playful tone („Hi! Ich bin Nyu“).
- A server admin may turn the mascot off (UwUMail branding): then no Nyu and no kaomoji.
- New poses are made in the Nyu repo (`assets-src/`, `scripts/build.py`, `tools/uwu-posen.py`)
  and need Lorin's approval. Then copy them to `styleguide/public/nyu/`, with `uwu.json`.

## The old vector Nyu

The SVG catalogue (`src/nyu/svg.ts`, `@uwusuite/design/nyu-svg`, the `nyu-*` classes in
`nyu.css`) is no longer a UI part. It stays only as the source of the app icons (`uwu-icons`,
`scripts/brand.mjs`; UwUMail keeps its cat envelope) and for the website until its redesign.

Every app replaces its vector Nyu with the painted one when it moves to 2.x, also the extras.
Hats, cameos and the keygen laser pad now have painted poses (`laser`). The Pomodoro tomato
and the mirror animations still lack theirs: they get their own painted poses in the Nyu
repo, never a vector copy in the app. Until a pose exists the app shows the outline there, so a
missing picture is visible.
