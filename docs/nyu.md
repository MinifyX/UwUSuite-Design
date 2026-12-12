# Nyu

Nyu is the mascot of MinifyX and the UwUSuite: a chibi catgirl with pink hair, a lilac bow, a
brown hoodie with a heart and a pink tail. Painted, never vector, always with a white sticker
edge, so she looks the same on light and dark ground.

## Where the pictures live

The painted poses are **private**. They live only in the private repo `MinifyX/Nyu`
(`@minifyx/nyu`, installed from Git with a token) and never go into this public package, its
tarball, the public styleguide or any public page. This package knows only their names and
draws whatever the app registers once at start:

```tsx
import { setNyuPoses } from "@uwusuite/design";
import { UWU_POSEN } from "@minifyx/nyu/uwu";

setNyuPoses(UWU_POSEN, { app: "brief" }); // the app's prop pose, see below
```

Without registration every `<Nyu>` is a labelled dashed outline: that is what the public
styleguide shows, and how a missing `setNyuPoses()` is easy to spot. The rig (WebGL, tracking,
Live2D) stays in the Nyu repo and never comes into the apps.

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

| App       | Pose      | App       | Pose       |
| --------- | --------- | --------- | ---------- |
| UwUSuite  | `box`     | UwUSSH    | `terminal` |
| UwUMail   | `brief`   | UwURDP    | `monitor`  |
| UwUMirror | `spiegel` | UwUAuth   | `ausweis`  |
| UwUNotes  | `notiz`   | UwUStatus | `lampe`    |
| UwULock   | `schloss` |           |            |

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
  and need Lorin's approval.

## The old vector Nyu

The SVG catalogue (`src/nyu/svg.ts`, `@uwusuite/design/nyu-svg`, the `nyu-*` classes in
`nyu.css`) is no longer a UI part. It stays only as the source of the app icons (`uwu-icons`,
`scripts/brand.mjs`; UwUMail keeps its cat envelope) and for the website until its redesign.
