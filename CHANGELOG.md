# Changelog

## 2.13.0

- **Button:** a busy button keeps the focus. It is `aria-disabled` instead of `disabled` and ignores clicks; tests that
  look for `disabled` on a busy button need `aria-disabled`.
- **Dialog:** a long text without controls can be scrolled by keyboard.
- **License:** GPL-3.0-or-later instead of MIT. Releases published so far stay under MIT.
- **Rule:** settings are compact rows, with previews only where the effect is not visible anyway (DESIGN.md → Inputs and forms).
- **Rule:** pictures reserve their place, shimmer softly while they load, then fade in (docs/states.md → Pictures).
- **App icons:** the shadow and white edge of the hearts and sparkles are no longer cut off at the top and bottom
  (UwUAuth, UwUDocs, UwUFiles, UwULock, UwUNotes). Copy the SVGs again and regenerate the platform files.
- **System look:** a frame for tabs that programs draw themselves, smooth small icons,
  13 px text in status bars, clean corners, and the current sizes of window buttons and taskbar
  (docs/system.md → Measures).
- **Pointers:** finer strokes and a thinner rim, a round question mark, and the turning NyuOS logo instead of the
  hourglass while waiting (docs/cursors.md).
- **System look:** fields, calendar, list headers, dragging, selected pictures and wizards (docs/system.md →
  Fields, calendar and wizards).
- **System look:** ink never shines through under the coloured arc of the logo (docs/system.md → Logo loading).
- **System look:** submenus stay open while the pointer is heading for them (docs/system.md → Submenus).
- **Pattern:** search instead of a long list, for settings with dozens of options (DESIGN.md → Inputs and forms).
- **Pattern:** many entries go to a sub-view, the page shows only the most important ones (DESIGN.md → Inputs and forms).
- **Rule:** targets that are easy to hit, after Fitts's law (DESIGN.md → Accessibility).
- **System look:** the shared parts of the NyuOS system apps (docs/system.md → System apps).
- **System look:** approved designs for the taskbar, start menu, desktop, motion and dark look of NyuOS
  (docs/system.md → Approved designs).
- **System look:** start menu with categories, clear glass, storage, choosing a default program, tabs in the title bar
  and bars with round ends (docs/system.md).

## 2.12.1

- **Nyu:** `MinifyX/Nyu` is public now (all rights reserved). The `nyu-assets` action fetches the poses without a
  token (`token` stays optional, no `NYU_TOKEN` secret needed). If the fetch fails the build has no Nyu, unless the
  new input `require: true` fails it, which release builds should set. App repos still never commit the poses.
- **System look:** the NyuOS logo as the loading symbol (docs/system.md → Logo loading).
- **System look:** the rainbow line in the bar of nyuos.de glides to the next section (docs/system.md → Website).

## 2.12.0

- **Nyu:** the painted prop poses `ordner`, `laser`, `briefkasten` and `tresor` (new in the Nyu repo).
  `NYU_APP_POSES` gets UwUDocs (`ordner`, like UwUFiles), UwUKeygen (`laser`), UwUMail-Server
  (`briefkasten`) and UwULock-Server (`tresor`); `uwu-gpui` knows them too. The styleguide shows them.

## 2.11.0

- **App icons:** UwUSuite, UwUStatus and UwUPulse have sticker icons. UwUSuite shows four app tiles (the styleguide
  uses it as favicon and logo), UwUStatus a status page with uptime bars, one pink outage and a green check, UwUPulse
  a smartwatch with a heart and a pulse line. Every app of the suite now has a v2 icon.
  `brand/app-icons-v2/icons/uwusuite-app-icon.svg` is now the UwUSuite icon; `brand/uwusuite-app-icon.svg` (box cat)
  is legacy and stays only until the website and apps switch.
- **System look:** how the NyuOS logo reacts to a press (docs/system.md → Logo press), and the bar and
  welcome of nyuos.de with its consent card (docs/system.md → Website).

## 2.10.0

One head for every tab on the phone, and the tab's sub-areas in thumb reach.

- **Tab-Startseiten:** a new rule in docs/mobile.md and DESIGN.md. Every tab's root page is a `<Screen largeTitle>`
  with the account avatar on the left (on every tab, opens the account sheet), round `NavButton`s on the right
  (search first, then the primary action) and the tab's name as the large title. The tab's sub-areas sit at the
  bottom, right above the tab bar. Section lists look like Mail's mailbox list. No pills or date lines around the
  title, no search button beside the tab bar, so the tab bar is equally wide on every tab. Android gets the same
  structure through `Screen` and `TabBar`.
- **TabBar:** new `above` slot for the current tab's segments. Fixed above the bar, clear of the safe area, gone
  while typing or searching; the page scrolls clear of it, and the Android FAB moves up above it.
- **Segmented:** new `size="large"`: full width, 44 px tall, body-size labels.
- **Menus:** new rule: a page's "…" menu (and a row's context menu) always holds every action of that page,
  including the ones that also sit as buttons in a toolbar or as swipe actions; the toolbar is only a shortcut.
  Destructive actions last, in red.
- **Phone toast:** no longer wraps after every word. It was centred with `left: 50%` + `translate`, which left it
  only half the screen to lay out in; now `inset-inline: 0` + `margin-inline: auto` + `width: fit-content`.

## 2.9.3

- **App icons:** UwUAuth has a sticker icon, an ID card on a clip with a photo and a gold check.

## 2.9.2

- **App icons:** UwUDNS has a sticker icon, a globe.
- **System look:** one colour for app icons and system surfaces when the user wants it, off by default
  (docs/system.md → Tint).

## 2.9.1

The app icons are soft pink instead of magenta.

- **App icons:** all eleven sticker icons in a soft pastel pink, with a neutral dark outline and shadow. The
  UwUSSH prompt is green. The motifs are unchanged.

## 2.9.0

Pointers to download, the look of system surfaces, and a styleguide with Nyu and the new app icons.

- **Nyu pointers:** 17 pointers for Windows (`nyu-cursors-windows.zip`, with an installer file) and, through
  the free app Mousecape, for macOS (`nyu-cursors-macos.zip`). Attached to this release. While waiting, rainbow
  sand runs through an hourglass that then flips over. Drawn by `cursors/draw.mjs`, no picture files
  (docs/cursors.md).
- **System look:** neutral greys for system surfaces, with small touches of the rainbow where something waits
  or helps (docs/system.md). The apps keep their accent.
- **Styleguide:** new section "Zeiger" with a live preview. Nyu's finished poses instead of labelled outlines
  (`styleguide/public/nyu/`, not under the MIT licence and not in the package), and the sticker app icons
  instead of the old ones.
- **App icons:** the stray line on the UwUKeygen key is gone.
- **Docs:** app-icons.md and DESIGN.md describe the sticker icons.

## 2.8.0

Nyu has a prop for UwUPulse.

- **`herz`:** new app pose, Nyu hugging a heart with a pulse line (picture in the Nyu repo, 0.2.2).
  `NYU_APP_POSES.UwUPulse`, and `Herz` in uwu-gpui.

## 2.7.1

Numbers that change no longer jump: every digit has the same width.

- **base.css:** `<time>`, `<output>`, `<table>` and `role="timer"` use tabular figures.
- **CountUp:** tabular figures built in, not only inside a `StatTile`.
- **Docs:** when to use `tabular-nums` (docs/typography.md → Digits), with a comparison in the styleguide.

## 2.7.0

Toasts that can be read, and the app icons as stickers.

- **Toaster:** errors stay until they are closed; a long text stays longer; at most 5 instead of 4,
  lying on top of each other and fanning out on hover, tap or focus, which holds them all. The same
  toast again counts up (`×3`) instead of piling up, except with an action. Closing a toast by
  keyboard hands the focus on. A very long text scrolls in its toast, the close button stays in view.
- **MobileToaster:** errors have a close button, repeats show their count, and an open sheet no longer
  blocks a toast that was up before it.
- **Upgrading:** `createToasts({ errorMs })` still limits how long errors stay; leave it out for the
  new rule. An app with its own `ToastStore` sets `Toast.count` itself. The unused token
  `--uwu-toast-error` is gone (`toast-error` in uwu-slint, `TOAST_ERROR` in uwu-gpui).
- **App icons v2:** every app has a sticker icon with outline and sticker edge, UwUDocs and UwUSweep
  included.

## 2.6.0

For PRM 2 in UwUMail: presets over settings and neutral symbols for channels.

- **PresetBar:** presets over a group of settings: Alles aus · Ausgewogen · Alles an, plus a
  read-only "Eigene" that is chosen when the settings match no preset. One line below says what the
  current state does and describes the group for screen readers. `labels` renames states (global
  presets), `fill` spreads it over the width on phones.
- **Channel icons:** `CHANNEL_ICONS`, `CHANNEL_ICON_KEYS` and `channelIcon()`, a neutral set of
  19 keys (`message`, `chat`, `phone`, `headphones`, `camera`, `users`, `globe` …) for the channels
  people create. No service logos. The server accepts only these keys (docs/icons.md).
- **Segmented:** a disabled option that is the chosen one no longer fades.

## 2.5.0

UwUSuite for Slint apps, and Nyu for release builds of any app.

- **uwu-slint:** the new crate for Slint (first user: the native UwUMail app). A Slint library with
  `Tokens` (every colour in the four themes, spaces, radii, durations, line heights, the focus
  ring's colour and width), `Ease`, `Type` (the type scale in each platform's points, with the
  optical factor and a `scale` for the system's text size) and `Icons` (the whole vocabulary,
  kebab-case, stroke 1.8). Generated by `pnpm build` like uwu-gpui. Use it as a build dependency:
  `uwu-slint = { git = "https://github.com/MinifyX/UwUSuite-Design", tag = "v2.5.0" }`, see
  docs/native.md.
- **Nyu in releases:** the composite action `.github/actions/nyu-assets` copies the private poses
  into a build folder with a read-only token, and leaves it empty without one (docs/nyu.md).

## 2.4.1

- **IconButton:** a `className` with `absolute`, `fixed` or `sticky` places the button again. The
  button's own `relative` (for the 44 px touch target) came later in the CSS and always won, so the
  eye in password fields fell below the field.

## 2.4.0

UwUSuite for native apps: the new crate `uwu-gpui` for GPUI (first user: UwUNotes).

- **uwu-gpui:** the 2.x tokens as a GPUI theme (light, dark, both with high contrast), following the
  system appearance; UwU Sans and UwU Console embedded; the icon vocabulary for `svg()`; base
  components (button, text input, checkbox/radio, tabs with close button and ● for unsaved,
  tooltip, status bar) and Nyu with all poses and the modes normal, quiet and off.
  Use it as `uwu-gpui = { git = "https://github.com/MinifyX/UwUSuite-Design", tag = "v2.4.0" }`.

## 2.3.0

What the UwUMail portal still took straight from Lucide, and a name for every menu.

- **Menu:** the open menu has an accessible name: `label` (default: the labels' `actions`,
  "Aktionen"), like `ContextMenu`.
- **Icons:** new meanings `mailProblem` (MailWarning), `spamFilter` (ShieldBan), `options`
  (Settings2), `undelivered` (MailX), `unavailable` (CircleSlash) and `continue` (ArrowRight).
  ArrowUp and ScrollText were already in as `moveUp` and `summary`.

## 2.2.0

Painted event poses for Nyu's cameos.

- **Nyu:** event poses for cameos: `weihnacht`, `party`, `nacht`, `verschickt`, `papierkorb`,
  `freund`, `kamera` (pictures in the Nyu repo).

## 2.1.0

What the app audit found built twice or more across the apps, now in the package.

- **Nyu at run time:** `loadNyuPoses(folder, { app })` reads the poses from a served folder with
  the Nyu repo's `uwu.json`. For builds that can't reach the private package (the UwUMail server's
  public source): without the folder there is simply no Nyu. `setNyuPoses(…, { missing: "none" })`
  does the same by hand; a picture that fails to load counts as missing, never a broken image. Nyu
  on screen updates when poses arrive later.
- **Nyu:** the pose `ordner` for UwUFiles (`NYU_APP_POSES.UwUFiles`), the scenes `design` and
  `assist` (UwUSSH onboarding).
- **`Menu`:** `at={{ x, y }}` opens it at the pointer without a trigger (replaces five
  `ContextMenu.tsx`), `checked` ticks, `shortcut` keys, `{ note }` lines.
- **`Dialog`:** first focus skips `[data-secondary]` buttons (with only those, the dialog itself);
  `padded`; `fixedHeight`.
- **`PasswordInput`, `SecretField`, `SecretText`, `Fingerprint`** (with the OpenSSH `randomart`),
  from UwULock and UwUSSH, as the 2.0 security patterns describe.
- **`StatusPill`**; `Segmented` takes numbers; `ProgressBar` `share={null}` (unknown, striped) and
  `striped`.
- **Icons:** `tablet`, `laptop`, `cast`, `shareScreen`, `wired`, `music`, `videos`, `removable`,
  `gridView`, `listView`.
- **`startPointerDrag`, `edgeByHalf`:** drag with pointer events, for Tauri on Windows (from the
  identical `dnd.ts` of UwURDP and UwUSSH).
- **`@uwusuite/design/boot.js`** (and `bootFile()`): the boot script as a file for a strict CSP.

## 2.0.0

Nyu is the chibi catgirl now. Breaking: the vector Nyu is no longer a UI part.

- **`<Nyu pose>`**, **`<NyuScene name>`**, **`<NyuBusy>`** (new): 22 painted poses (13 moods, 9 with
  an app's prop) and 32 scenes, merged from the apps' own copies. The pictures are private and
  come from `@minifyx/nyu` via `setNyuPoses(UWU_POSEN, { app })`; this public package never
  contains them and shows a labelled outline until they are registered.
- **Real errors show no Nyu:** `NyuScene name="loadError"` renders nothing.
- **Removed:** the SVG `Nyu` component (`shell`, `mood`, `blink`, `title`), `NyuFace`, `NyuEars`,
  `NyuPaw`, `Sticker`, `NYU`, `MOODS`, `SHELLS`, `VIEWBOX` from the main entry. The SVG catalogue
  stays in `@uwusuite/design/nyu-svg` only as the source of the app icons and for the website.
- **`Wordmark`:** `shell` is replaced by `icon` (the app icon's symbol).
- **`EmptyState`** fits images as well as SVG art.
- Migration: [docs/migration.md](docs/migration.md) step 7, [docs/nyu.md](docs/nyu.md).

## 1.25.0

Trees in grouped lists, and a few fixes for the iOS bar.

- **`ListRow depth`** (1–3, `data-depth`): the whole row moves in 26 px per level, icon and
  hairline included; on iOS a soft rounded elbow leads from the parent's icon, Android only indents.
- **`ListRow expanded` + `onToggle`**: a disclosure button at the end (44 px, `aria-expanded`, new
  labels `expand`/`collapse`), a sibling of the row's own button, never nested. Collapsed it is
  tinted pink, the chevron turns (no animation under reduced motion).
- **iOS navbar:** once collapsed its backdrop is solid down to the bar's end and fades out 16 px
  below, so rows no longer show beside the small title.
- **`NavButton`** with its own content (an avatar) stays round and keeps its `aria-label`/`title`.

## 1.24.0

States and timing: what an app shows while it waits, when things come and go, and at the edges
of a window.

- **Timing tokens:** `--uwu-duration-leave` (160 ms), `-theme` (240 ms), `-highlight` (1.6 s),
  `--uwu-delay-tooltip`, `-submenu`, `-preview`, `-spinner`, `--uwu-spinner-min`,
  `--uwu-toast-info`, `-error`, `-action`. Also in the Swift, Kotlin and DTCG export.
- **`useDelayedVisible`** (new): spinners and skeletons only after 400 ms, then at least 500 ms.
- **`Skeleton`** (new) with a shimmer that stops under reduced motion.
- **`leave()`**, **`data-uwu-new`**: rows leave in 160 ms and arrive with a fading accent tint.
- **`useScrolled`** and `.uwu-scroll-header`: line and shadow once content scrolls under the header.
- **`viewTransition()`**, **`sharedName()`**: cross-fades and shared-element flights through the
  View Transitions API, plain updates without it or under reduced motion. `useAppearance`
  cross-fades theme, contrast and accent changes after the first paint.
- **`useWindowActive`**: `<html data-window>`; an inactive window mutes selection and the nav pill.
- **Charts:** `uwu-grow-y`, `uwu-grow-x`.
- **`print.css`** (new, in `tailwind.css` and `plain.css`): light, no chrome, no motion.
- **CJK:** `:lang(ja|zh|ko)` drops the extra tracking and adds the system's CJK faces.
- **`Tooltip`** waits 500 ms on hover (at once on focus, and at once for the next one).
- **Toasts** with an action stay 10 s (`actionMs`); the toaster is marked `data-uwu-toaster`.
- **Docs:** `docs/states.md` (waiting, lists, selecting many, forms, offline and conflicts,
  notifications and tray, updates and „Was ist neu“); `docs/motion.md`; the v2 comparison now rates
  motion correctly.

## 1.23.0

The accent can change, and the package checks the apps.

- **Akzentfarbe** (new setting): Pink, Violett, Blau, Türkis or Graphit. `useAppearance({ …, accent })`
  and `applyAppearance` set `<html data-accent>`; `bootScript` restores it before the first paint;
  `ACCENTS`, `ACCENT_LABELS` and the type `Accent` are exported. Each preset was computed in OKLCH and
  keeps every pair of the pink in light, dark and both high-contrast themes (tests for all of them).
  The focus ring, the primary shadow, the drag glow, the toast's and window bar's accent and the
  Android indicator follow the accent.
- **`AccentPicker`** (new): round swatches as a radio group, arrow keys, 44 px targets on a phone.
- **New names:** `--uwu-accent`, `-accent-solid`, `-accent-solid-hover`, `--uwu-on-accent`,
  `-accent-ink`, `-accent-tint`, `-accent-tint-strong` and Tailwind `bg-accent-solid`,
  `text-accent-ink` … The `pink-*` names are aliases until 2.0. Every component uses the new names.
- **`--uwu-brand-pink`, `--uwu-brand-pink-solid`** (new): the pink that never follows the accent. The
  wordmark's "UwU" and the high-contrast account pink use it.
- **`uwu-lint`** (new binary): raw colours, Tailwind's palette, arbitrary colour classes, website
  styles in apps, plain black and white, the renamed pinks. `--report` prints the adoption numbers.
  Settings under `uwuLint` in the app's package.json (docs/lint.md).
- **`uwu-codemod accent`** (new binary): rewrites an app from the pink names to the accent names.
- **Token export:** `pnpm build` writes `dist/tokens/` with DTCG files per theme, `UwUTokens.swift`
  and `UwUTokens.kt`, exported as `@uwusuite/design/tokens/*`.
- **Migration:** an admin's `branding.css` (UwUMail-Server) has to set `--uwu-accent-*` instead of
  `--uwu-pink-*`; `uwu-codemod accent` also rewrites `.rs` files.

## 1.22.0

Receipts („Belege“) for UwUMail: the building blocks for payments, invoices and refunds found in mails.

- **`ReceiptCard`**, **`ReceiptRow`**, **`ReceiptMonthHeader`**, **`ReceiptPurgeBadge`**,
  **`ReceiptDeleteDialog`** (new, `src/components/Receipt.tsx`) on `Card`, `Pill`, `Tag`, `Hint` and
  `Dialog`; every word through `labels` (`RECEIPT_LABELS_DE`). Refunds say so in words and with a
  plus sign, business is a toggle with `aria-pressed` and a tag with icon and word. Deleting a
  business receipt asks twice (GoBD warning, then a box to tick before the final button works).
- **`formatAmount`**, **`formatDay`**: minor units by the currency's own decimals; calendar days
  without a time-zone shift.
- **`ICONS.receipt`** (new meaning, lucide `Receipt`).
- **`Dialog`**: `describedBy` sets `aria-describedby`.
- No new colours: only tested pairs (`pink-ink`/`success-ink`/`warning-ink` on their tints, `muted`).
- Styleguide: „Belege“ under Komponenten.

## 1.21.0

Drag and drop, first for moving mail into folders in UwUMail (webmail and app).

- **`startDrag`**, **`useDropTarget`** (new, `src/lib/dragDrop.ts`): the browser's drag runs
  underneath, but the card is ours: sender and subject on a card that follows the pointer and tilts
  with the movement; with several rows two more cards fan out behind it and a pink badge counts
  them. Targets light up pink (`data-uwu-drop="over"`, a short breath on entering), targets that
  can't take the drag are dimmed (`"blocked"`). On drop the card flies into the target, which
  bounces once and pops its `Badge`. What a drop carries stays in the package, never in the
  DataTransfer, so drags from other apps or pages move nothing. `onSpringOpen` opens a collapsed
  folder after 600 ms.
- **`useDragAutoScroll`**: a list (the folder tree) scrolls while a drag rests near its edge.
- **`useFlip`**: rows glide to their new places when rows leave or come (`data-uwu-flip`).
- **`dragdrop.css`** (in `tailwind.css` and `plain.css`), token **`--uwu-shadow-drag`**
  (`shadow-drag`). `Badge` carries the class `uwu-badge`.
- All movement only under `prefers-reduced-motion: no-preference` and without
  `data-motion="reduced"`; otherwise the result is just there.
- Styleguide: new section „Ziehen & Ablegen“ with a working demo.

## 1.20.0

Fixes from the UwUMail UI check, for every app.

- **`Menu`**: opens in the top layer (popover) where the engine has it, so an ancestor with a
  transform, `isolation` or `overflow: hidden` (a composer, a rail with `NavIndicator`) no longer
  covers or cuts it. It stays in its place in the DOM; without popovers it is fixed as before.
- **`Tabs`**: stay one line that scrolls sideways and fades at the edges with more
  (`.uwu-scroller`); the picked tab scrolls into view. New `href` per tab: link tabs in a `<nav>`
  with `aria-current="page"` for sub-pages; a plain click calls `onChange` for the router.
- **`.uwu-scroller`** (new class): a sideways row of chips or filters with fading edges. Engines
  without scroll-driven animations keep a thin scrollbar as the hint.
- **`SettingRow`**: `stack` puts a wide control under the text on a phone.
- **`Segmented`**: the track has a `line` ring, so it shows on a canvas page; labels stay on one
  line; `className="w-full"` spreads the choices. On a phone each choice and each `IconButton` is
  44 px to the finger (an invisible margin, same look).
- **`TextInput`**, **`TextArea`**: a width in `className` (`w-24`) now wins over the default
  `w-full`.
- **`Tooltip`**: `wrapsControl` for a button or link (no extra tab stop, describes the child) and
  `side="right"` for vertical rails.
- **Tokens** `--uwu-window-bar`, `-ink`, `-accent` (new): the header of an in-app window like the
  composer, dark in both themes (`bg-window-bar text-window-bar-ink`).
- **Base**: checkboxes, radios and sliders take `accent-color: pink-solid`; search fields hide the
  engine's own clear button. New `.uwu-bare-field` (focus line for frameless inputs) and
  `<details class="uwu-disclosure">` (chevron instead of the triangle).
- **Mobile**: the sticker sheet class no longer styles the mobile `Sheet` (dashed line and frame
  in every app sheet). Tab bar labels keep a small gap and tighter letter spacing.

## 1.19.1

- **`Menu`**: is fixed to the window now, so a scrolling sidebar or list no longer cuts it off (a
  menu at the right edge of a narrow sidebar lost the start of every line). It stays inside the
  window: it opens to the other side where its own has no room and moves sideways off the window's
  edge. It closes when the page behind it scrolls or the window changes size. Apps need no changes.

## 1.19.0

- **`UploadButton`** (new): a pill that takes files by drop or by click. It swells while a file
  hovers, fills with the file name and percent while the app uploads, and turns into the accent
  colour with a check that pops in when done; `error` shows the reason and a click picks again.
  The app keeps the upload and sets `status`, `progress` and `fileName`. Screen readers get a
  native `<progress>` and a polite status line. Without motion the states only change colour.
- **`UwuLabels`**: `uploadIdle`, `uploadRelease`, `uploadStarted`, `uploadDone`, `uploadFailed`.

## 1.18.1

- **`Menu`**: opens to the other side when its own has no room (the nearest scrolling box or the
  window ends there) and the other has more. With too little room on both sides it takes the bigger one and scrolls. Before, a long menu low on the page was cut off.

## 1.18.0

Two components that the server web UIs each built for themselves. Apps need no changes.

- **`Tabs`**, **`TabPanel`**, **`useTabsId`** (new): tabs for the parts of a page (`line`, pink
  underline) or the views of a list (`segmented`, the `Segmented` look). WAI-ARIA tabs: arrow keys,
  Home and End pick a tab, only the picked one is in the Tab order, disabled tabs are skipped. With
  `idPrefix` (from `useTabsId`) each tab names its `TabPanel`. Tabs keep `data-tab={id}`.
- **`Section`** (new): a part of a page or settings page with an uppercase group title (`h3`, or
  `h2` with `level={2}`) that names it, an optional `lead` line and `actions`, then the content
  with an even gap.
- **`Card`**: `level` (2, 3 or 4) for the title's heading, for cards inside a `Section`. Default `h2`
  as before.
- **`Segmented`**: the up and down arrow keys move the choice too, like in every radio group.

## 1.17.0

- **`ICONS.parcel`** (new meaning, lucide `Package`): a shipment in the Pakete view and the parcel chip
  on a mail. Carriers get no icon of their own; their name stands next to it.

## 1.16.2

- **`topModal`** (new export): the topmost modal opened by `Dialog` or `CommandPalette`, as a
  `useSyncExternalStore` source (`subscribe`, `get`). An app with its own toast stack portals it
  there, as `Toaster` does, so its toasts stay visible and usable over a dialog.

## 1.16.1

Two fixes for apps that use `Dialog`. Apps need no changes.

- **Toasts** show above an open modal dialog (`Dialog`, `CommandPalette`) and can be read and
  clicked there: the toast stack moves into the topmost open dialog and back out when it closes.
  Before, they sat behind the backdrop and were inert.
- **`Dialog`** closes itself when it is unmounted while open, so focus goes back to where it was
  before the dialog opened instead of to nobody. A late `close` event after a reopen (React
  StrictMode) no longer calls `onClose`.

## 1.16.0

Keyboard and screen reader fixes. Apps with their own `ToastStore` must add `pause` and `resume`; all other apps need no changes.

- **Focus ring** stays visible in forced-colors mode (transparent outline instead of `none`).
- **`Field`** links its hint and error to `TextInput`/`TextArea`/`Select` (`aria-describedby`) and
  sets `aria-invalid` on error, so the field also gets its error border. Explicit props win.
- **`Dialog`** starts on the first control (or `[data-autofocus]`/`autoFocus`) instead of the X,
  calls `onClose` when the browser closes it itself, and the page underneath no longer scrolls.
- **`Menu`**: Tab closes it, focus returns to the trigger after Escape or a selection, Home/End.
- **Toasts** stay while hovered or focused (new store methods `pause`/`resume`).
- **Mobile `Sheet`/`FullScreenDialog`/`ContextMenu`** make the background `inert` while open.
- **`CountUp`** can no longer flash a wrong number in its first frame.

## 1.15.2

- **`uwu-page`, `uwu-stagger`**: the animation no longer stays applied after it ends (fill
  `backwards` instead of `both`). Before, the page and every card kept a stacking context and, for
  the cards, a containing block for `position: fixed` children, so unportaled popovers could layer
  or position wrongly.

## 1.15.1

- **`NavIndicator`**: no longer sets an inline `position: relative` on the nav, which overrode a
  drawer that turns `fixed` below a breakpoint after the window was resized. The nav gets it from
  a layered, zero-specificity rule instead, so the app's own `fixed`/`sticky` wins.
- **`NavIndicator`**: a general `:hover` background (e.g. `button:hover`) no longer covers the pill
  on the active row.

## 1.15.0

Motion for overviews and page changes. Everything stays still under reduced motion.

- **`revealFrom(target, origin?)`**: uncovers the app with a circle growing from the logo or
  lock (start, unlock, sign-in). New token `--uwu-reveal-backdrop` (`bg-reveal-backdrop`).
- **`CountUp`**: a number that counts up when it appears and from old to new when it
  changes; screen readers only hear the final value. **`StatTile`** uses it for a numeric
  `value` (new `format`); numbers are now grouped in the page's language (`<html lang>`),
  e.g. 12480 shows as „12.480“ in German.
- **`ProgressBar`** fills from 0 the first time it shows.
- **`uwu-page`** fades a page in, **`uwu-stagger`** brings its cards in one after the other.
- **`NavIndicator`**: the active nav row's background as one pill that slides to the row with
  `aria-current` or `aria-selected`.
- **`motionAllowed()`**, `tokenMs()`; tokens `--uwu-duration-count`, `--uwu-duration-reveal`,
  `--uwu-stagger-step`.

## 1.14.0

The last pieces UwUMail's portal and webmail still drew themselves.

- **`Dialog`**: new `labelledBy` for dialogs that draw their own heading; a
  `title` now names the dialog for screen readers.
- **`StatusDot`, `StatusLine`**: new `danger` state (red: broken).
- **`Segmented`, `Switch`**: new `describedBy` for a hint below them.
- **`Toggle`** no longer shrinks in narrow rows.
- **`SettingRow`**: a function child gets the ids for its control; new
  `disabled`, `wrap` and `className`.
- **`StatTile`**: a figure with a label, an icon and a note.
- **`ProgressBar`**: work in progress or a fill level (amber above 75 %, red
  above 90 %), CSP-safe.
- **`ResizeHandle`**: drags a column wider or narrower, with the keyboard too
  (arrows, Shift, Home/End, Enter resets).
- `ICONS` has 25 new meanings from the UwUMail portal.

## 1.13.0

Avatars without a picture show a blobatar instead of initials.

- **`Avatar`**: the fallback is a deterministic blob (blobatar, MIT) with its
  own colour per person. It moves on hover and holds still under reduced
  motion. New `seed` prop (e.g. the e-mail address, trimmed and lower-cased);
  without it the blob comes from `name`.
- **Breaking**: the `color` prop and the coloured initials circle are gone.
  `AVATAR_COLORS`, `avatarColor` and `initials` stay exported.
- **`AvatarBlob`**: the blob alone, filling its parent, for apps with their own
  avatar circle (sender pictures in Mail).
- `tailwind.css` and `plain.css` now import `blobatar/motion.css`.

## 1.12.0

Overlays with content no longer close on a stray click.

- **`Dialog`**: `closeOnOutsideClick` now defaults to `false`. The X, Escape and
  the dialog's own buttons close it. Pass `closeOnOutsideClick` to get the old
  behaviour for a dialog without input.
- **`Sheet`**: tapping beside a sheet no longer closes it. Dragging down
  (unless `dismissible={false}`), Escape and the leading button still do.
- Menus, the context menu and the command palette are unchanged.

## 1.11.0

Command palette for UwUSSH first (Ctrl+Shift+K / ⌘K), later Mail and Lock.

- **`CommandPalette`**: grouped commands in a modal `<dialog>` 12vh from the
  top, built as an ARIA combobox (`role="combobox"` field, `listbox` with
  labelled `group`s and `option`s). Arrows wrap across groups, Home/End,
  Enter runs, Ctrl/Cmd+Enter or Ctrl/Cmd+click passes `{ modifier: true }`,
  Esc and a click beside it close (only the innermost dialog), focus goes back
  unless the app moved it, a polite live region counts the results. Rows take
  an icon, a label, a muted detail and a trailing node; the active row is
  `pink-tint` / `pink-ink` with an outline in high contrast. `held`,
  `filter={false}` for app-built groups, `footer`, `emptyText`, `className`.
- **`filterCommands(groups, query)`**: every word must match `text` or
  `keywords`, ignoring case and accents; prefix and word-start matches first;
  empty groups go.
- **Labels:** `commands`, `commandPlaceholder`, `noResults`, `resultCount`
  (`{count}`), `commandHints` in German and English.
- **Tests:** combobox behaviour, `filterCommands`, contrast pair `muted` on
  `pink-tint` (detail text in the active row).
- **Styleguide:** new section „Befehlspalette“ with a live example (Strg+K).
- **Docs:** `DESIGN.md` overlays: `CommandPalette`.

## 1.10.0

Stickerbogen: the look of the new uwu.minifyx.de, as plain CSS for marketing
pages (not for app chrome).

- **`sticker.css`** (`@uwusuite/design/sticker.css`, also in `plain.css` and
  `tailwind.css`, in the `components` layer): `.uwu-dotgrid`, `.uwu-sheet`,
  `.uwu-sticker` (`--l`), `.uwu-tape` with `.uwu-tape__window` and
  `.uwu-tape__track`, `.uwu-chip` (`--beta`, `--new`), `.uwu-fact`,
  `.uwu-tilt`, `.uwu-mark`, `.uwu-hop`. Runs under a strict CSP (tilt via
  `--tilt`, set through CSSOM). Every animation and transition only runs under
  `prefers-reduced-motion: no-preference` and without `data-motion="reduced"`
  (tested); without motion the tape is a static list.
- **Tokens** in light, dark and high contrast: `--uwu-tape` / `--uwu-tape-ink`
  (7.8:1 light, 8.8:1 dark, ≥13:1 high contrast), `--uwu-dot`,
  `--uwu-sticker-edge`, `--uwu-sticker-shadow`, `--uwu-tilt-sm` (0.7°),
  `--uwu-tilt-md` (4°). Tailwind: `tape`, `tape-ink`, `dot`, `sticker-edge`.
- **Tests:** contrast pairs for tape, chips and the mark in every theme.
- **Styleguide:** new section „Stickerbogen“ with every class.
- **Docs:** `DESIGN.md` section "Website / Stickerbogen" (when to use it, tilt,
  motion and tape rules); `CLAUDE.md` with the accessibility rules (WCAG 2.2
  AA) for this package.

## 1.9.0

Accessibility (WCAG 2.1 AA, 1.4.3 and 1.4.11). Token values change, so the
look shifts a little: input outlines and the switch track are darker and the
focus ring is solid.

- **Focus ring:** `--uwu-focus` is now an opaque 3 px `pink-solid` ring
  (`#e11d74` light, `#ff7fac` dark) instead of pink at 35–40 %. That is 4.1:1
  or more against canvas, surface and elevated (was 1.5:1 light, 2.3:1 dark);
  a test checks it in every theme. High contrast keeps black or white.
- **Inputs:** `TextInput`, `TextArea` and `Select` draw their outline in
  `control` at full strength (was 60 %, 2.1:1; now 3.5–4.1:1). Placeholders
  are `muted` instead of `faint` (2.7:1 → 5.5:1).
- **Switch:** the track off is `control` at full strength (was 70 %, 2.4:1;
  now 3.5–4.1:1).
- **High contrast:** glass buttons and the glass search field keep their focus
  ring (the high-contrast glass rule removed it).
- **`Screen` (`NavBar`):** new `label` prop for the region's name when the
  title is not unique on the page (several demo phones, split views).
- **Tailwind:** `leading-reading` and `leading-tight` map
  `--uwu-leading-reading` and `--uwu-leading-tight`.
- **Styleguide:** the demo phones have unique region names and scale down on
  narrow screens (no side scrolling at 375 px), code blocks and wide tables are
  keyboard-scrollable regions, the contrast grid draws its failing samples as
  labelled negative examples, icon labels use `pink-ink`.
- **Docs:** `DESIGN.md` at the root: the whole system in one file for coding
  agents and design tools (DESIGN.md format), with rules for agents. It is now
  part of the package (`files`). It matches the code: weights (650 for mobile
  titles), spacing exceptions, the mobile shadows and platform motion as
  documented exceptions, every Nyu colour, the manifest `background_color`
  (`canvas` #f8f4f6).
- **Docs:** native SwiftUI sheets (AutoFill and other extensions) in
  `docs/mobile.md`: token colours as dynamic colours, header, search, grouped
  lists, empty states. First user: UwULock's AutoFill sheet (0.6.0-beta.5).

- **Docs:** `DESIGN.md` at the root: the whole system in one file for coding
  agents and design tools (DESIGN.md format), with rules for agents.
- **Docs:** native SwiftUI sheets (AutoFill and other extensions) in
  `docs/mobile.md`: token colours as dynamic colours, header, search, grouped
  lists, empty states. First user: UwULock's AutoFill sheet (0.6.0-beta.5).

## 1.8.1

iPhone search with the keyboard up:

- **The page stays in sight:** iOS does not resize the page for the
  keyboard, it scrolls it until the focused field shows. With the search
  field at the bottom that pushed the whole layout out at the top, so the
  results were hidden until the keyboard went away. `MobileShell` now follows
  the visible part of the page (`visibleArea`, `data-keyboard`) and scrolls
  the page back when the keyboard closes. `useKeyboardOpen()` tells a page
  that the keyboard is up (e.g. for a small title).
- **Back button in the row:** while searching, a round glass back button
  (chevron, "Zurück") sits in one row with the field instead of the shrunken
  tab bar with the tab's icon; both line up with and without the keyboard.
- **Breaking:** `--uwu-keyboard` is gone and `SearchField` no longer reads the
  keyboard itself. A standalone `SearchField` now starts 12 px from the left
  edge (was 76 px, beside the shrunken tab bar); in search mode the TabBar's
  `className` sits on the row. Inside a following shell `useKeyboardInset()`
  must not lift anything (the shell already shrank).
- The shell leaves pinch zoom alone and needs a fixed or unscrolled container
  (it scrolls the page back to the top when the keyboard closes).

## 1.8.0

Text sizes per platform and the system's text size ([typography.md](docs/typography.md)):

- **Platform scales:** every size token (`--uwu-text-*`) and the new roles
  (`--uwu-type-*`, Tailwind `text-type-*`, named after Apple's text styles)
  follow `<html data-type>`: macOS after the HIG (body 13 pt), iOS/iPadOS
  after Dynamic Type "Large" (body 17), Android after Material 3 (body large
  16), Windows and Linux the desktop scale as before (body 14). New token
  `--uwu-text-large` (`text-large`) for large titles.
- **Optical size:** UwU Sans is set larger by its x-height against the system
  font (SF Pro, Roboto: × 1.06), so it reads as large as the system's text.
  The picker fonts get their own factors.
- **System text size:** `useTypeScale` (or `resolveType` + `applyType`) reads
  Dynamic Type on iOS through `-apple-system-body`, leaves Android's WebView
  text zoom alone (it already applies the system size) and re-reads when the
  app comes back to the front. Darstellung → Textgröße:
  `TEXT_SIZE_CHOICES` (Kleiner · System · Größer · Sehr groß) on top.
- **iPhone/iPad app on a Mac:** `currentTypePlatform(build)` takes the build
  platform, so the iOS build on an Apple silicon Mac keeps the iOS scale
  (macOS shows it at 77 %; with desktop sizes its text ended up at 10 pt).
- **Mobile components:** every text size in mobile.css is a role now (no px);
  `MobileShell` carries `data-type`. Search fields stay at 16 px or more on
  iOS. Button `lg`, EmptyState, Card and StatusLine sizes follow the tokens;
  avatar initials stay fixed with their circle.
- **base.css:** `text-size-adjust: 100%` (iOS no longer enlarges text when
  the phone turns) and `font-synthesis: none` (no fake bold or italic).
- **Weights:** rows, counts and metadata are regular (400); labels and the
  selected row 500. Documented in typography.md.
- **macOS menu:** `setMacMenu` without `lang` follows `<html lang>`
  (`menuLanguage()`) instead of always German.

## 1.7.1

Fixes from integrating the mobile components into UwULock:

- **Haptics:** `tauri-plugin-haptics` has no `haptics:default` permission
  set; docs/mobile.md lists the three feedback permissions `haptic()` needs
  (a test keeps them in step with the commands).
- **NavBar:** the small title no longer reserves a fixed 80 px on each side.
  The bar is a three-column grid: the buttons keep their width, a short title
  stays centred and a long one ends in "…" instead of running under a text
  button such as "Bearbeiten".
- **ListRow:** the solid icon tone keeps a visible glyph on Android (accent
  ink, as there is no tile there). The word screen readers hear after a
  tap-to-copy row comes from `UwuLabels` (`copy`: "kopieren", "copy");
  `copyLabel` still overrides it per row.
- **Text fields on mobile:** a bare input inside a rounded field or field row
  no longer draws the global focus box; the caret shows focus in the accent,
  and a container marked `data-uwu-field` (the search fields already are)
  gets the ring around its own shape (inset in a grouped card).

## 1.7.0

- **Mobile patterns** for the suite's iPhone, iPad and Android apps, from the
  approved UwULock prototype ([mobile.md](docs/mobile.md)):
  - Tokens: Liquid Glass (`--uwu-glass*`), Material 3 surface tones from the
    suite pink (`--uwu-m3-*`, contrast-tested) and `--uwu-scrim`, in light,
    dark and high contrast. Glass turns solid without `backdrop-filter`, with
    reduced transparency and in high contrast.
  - `mobile.css` (part of `tailwind.css` and `plain.css`, also
    `@uwusuite/design/mobile.css`), in the `components` layer.
  - Components: `MobileShell`, `TabBar` (iOS glass capsule with search button
    and a search field above the keyboard, Android M3 navigation bar, iPad
    floating top bar), `Screen`/`NavBar`/`NavButton` with collapsing large
    titles, `GroupedList`/`ListSection`/`ListRow` with tap to copy,
    `SwipeRow`, `ContextMenu`, `PullToRefresh`, `Sheet` (detents, M3 bottom
    sheet, iPad form sheet), `FullScreenDialog`, `Stepper`, `MobileToaster`
    (iOS toast, Android snackbar), `Fab`, `SearchBar`, `SplitView` with
    `SidebarRow`.
  - Hooks: `useDeviceKind`, `useEdgeBack`, `usePredictiveBack`,
    `useLongPress`, `useHaptics`/`haptic` (Tauri haptics plugin, else
    `navigator.vibrate` on Android), `useKeyboardShortcut` (iPad ⌘F, ⌘N),
    `useKeyboardInset`. The gesture thresholds are pure functions in
    `gestures.ts`.
  - Styleguide: a Mobil section with iPhone, Android and iPad frames.
- **Toaster:** a toast takes a `detail` line.
- **Labels:** words for the mobile components (`back`, `search`, …).
- `matchesAccelerator()` matches a key press against a Tauri accelerator.

## 1.6.2

- **Dialog:** a dialog opened from inside another closes on its own on Escape;
  the one behind it stays open. React used to hand the `cancel` on to the outer
  dialog too, so apps needed a wrapper for it.
- **Menu:** `{ heading: "…" }` entries start a labelled section
  (`role="group"`) up to the next heading. Long menus scroll, at most
  `min(75vh, 520px)` high; apps drop their own max-height.
- **uwu-icons:** a mono symbol that is not square is centred in a square canvas
  (with room for the thicker outlines) for `tray-template.png`, so apps no
  longer need a hand-drawn `<app>-tray-template.svg` for it.

## 1.6.1

- **Button:** a focused primary button shows the focus ring; its own
  `shadow-primary` used to cover it (`focus-visible:shadow-focus`).
- **TitleBar:** `maximizable={false}` for fixed-size windows such as an
  installer: no maximize button, and a double-click on the bar does nothing.

## 1.6.0

- **Icons:** `ICONS` gets the meanings UwUMail-Client needs to move onto the
  package (77 new, all Lucide glyphs):
  - mail: `mail`, `compose`, `reply`, `replyAll`, `forward`, `drafts`,
    `allMailboxes`, `unread`, `move`, `label`, `labels`, `spam`, `notSpam`,
    `spamCheck`, `block`, `attachment`, `signature`, `sendLater`,
    `imagesBlocked`, `redirect`, `quote`, `rules`, `select`, `selectAll`,
    `automatic`, `offline`, `verified`, `score`;
  - writing: `bold`, `italic`, `bulletList`, `addImage`, `insert`;
  - assistant: `summary`, `rewrite`, `adjust`, `proofread`, `localModel`,
    `experimental`;
  - calendar: `calendar`, `agenda`, `addEvent`, `findEvent`, `invitation`,
    `removeEvent`, `time`, `repeat`, `location`, `description`, `videoCall`,
    `comment`, `maybe`;
  - contacts: `contacts`, `contact`, `addContact`, `people`, `profile`,
    `phone`, `birthday`, `anniversary`, `celebration`, `camera`;
  - kinds of files: `document`, `imageFile`, `codeFile`, `spreadsheet`,
    `audioFile`, `videoFile`, `archiveFile`;
  - app settings: `appearance`, `addons`, `layout`, `device`, `loading`,
    `zoomIn`, `zoomOut`, `mixed`.
- docs/icons.md explains them and their close neighbours (`pending` vs
  `time` vs `sendLater`, `share` vs `people`, `warning` vs `spam`).

## 1.5.0

- **Icons:** `ICONS` gets the meanings UwUSSH and UwURDP need to move onto
  the package:
  - sessions: `server`, `connect`, `disconnect`, `tunnel`, `admin`,
    `keyboard`, `fit`, `overview`;
  - files on a host: `files`, `parentFolder`, `drive`, `permissions`;
  - actions: `start`, `stop`, `export`, `signIn`; spaces: `work`.
- **New suite icon `tunnel`** (`Tunnel`): Lucide has no tunnel. An arch over
  the ground line, drawn by the suite icon rules.
- docs/icons.md explains the new meanings and their close neighbours
  (`fit` vs `fullscreen`, `overview` vs `collection`, `server` vs `network`).

## 1.4.1

Gaps UwULock-Client found while moving its desktop app onto the package.

- **`Segmented` can be disabled:** `disabled` greys out the whole control
  (`aria-disabled` on the group, every option a disabled button), and an
  option can carry `disabled: true` on its own. Arrow keys skip disabled
  options, and when the chosen one is disabled the first usable option keeps
  the tab stop. New type `SegmentedOption`. Apps no longer need a
  `<fieldset disabled>` around it.
- **Fix: `Segmented` in high contrast marks its choice with a shape.** Canvas
  and surface are the same colour there (white, or black in dark), so the
  chosen option was shown only by its text colour. It now gets a 2 px ink
  outline (21:1, WCAG 1.4.1 and 1.4.11); `tests/contrast.test.ts` checks the
  pair.
- **Fix: `Dialog` footers on phones.** Below 700 px the footer buttons share
  the row and grow to fill it; what doesn't fit wraps onto a full-width line
  of its own, so with three buttons the last one (the primary) gets a whole
  row. Full-screen phone dialogs keep clear of the notch and the home
  indicator (`env(safe-area-inset-*)`).
- The styleguide shows a disabled `Segmented`, one with a disabled option,
  and a dialog with three buttons.

## 1.4.0

- **Icons:** `ICONS` gets the meanings UwULock needs to move onto the
  package, all from Lucide (no new suite icons):
  - vault and secrets: `vault`, `website`, `card`, `identity`, `note`,
    `sshKey`, `wifi`, `passkey`, `securityKey`, `fingerprint`,
    `masterPassword`, `oneTimeCode`, `generate`, `maskedAddress`, `inbox`,
    `travelMode`, `securityCheck`, `review`, `reminder`, `organization`,
    `collection`, `qrCode`, `import`, `image`, `moveUp`, `moveDown`;
  - remote access: `terminal`, `computer`, `network`;
  - installers and media: `sound`, `soundOff`.
- docs/icons.md explains the new meanings and where they differ from close
  neighbours (`secret` vs `sshKey`, `locked` vs `masterPassword`,
  `notifications` vs `reminder`).

## 1.3.0

- **Fix: the package loads in plain Node.** The JavaScript in `dist/` had
  relative imports without an extension (`./components/Button`), which Vite
  resolves and Node does not, so apps' vitest runs needed
  `server.deps.inline`. Every relative import now carries `.js`, and
  `pnpm build` imports each entry point (`.`, `./tauri`, `./nyu-svg`) with
  Node and fails if one does not load.
- **Icons:** `ICONS` gets the meanings of an editor, from UwUNotes: `file`,
  `newFile`, `folder`, `folderOpen`, `newFolder`, `save`, `saveAll`,
  `closeFile`, `closeAll`, `print`, `compare`, `replace`, `collapseAll`,
  `gitBranch`, `sidebarHide`, `sidebarShow`, `preview`, `outline`,
  `bookmark`, `notebook`, `restore`.
- Reminder for apps on 1.1: since 1.2.0 `uwu-icons` sets the Dock icon into
  Apple's grid itself, so an app's own macOS icon step can go.

## 1.2.0

macOS: the apps now get what a Mac app needs (docs/macos.md).

- **Menu bar:** `setMacMenu()` in `@uwusuite/design/tauri` sets the suite's
  menu bar in Apple's order: app menu (About, Einstellungen … ⌘,, Services,
  hide, quit), Ablage, Bearbeiten, Darstellung, the app's own menus, Fenster,
  Hilfe. The standard items are AppKit's own, the Window and Help menus are
  marked for macOS. German and English. `macMenuSpec()` returns the same as
  data. The title bar's actions move here on a Mac; the gear becomes ⌘,.
- **Shortcuts:** `shortcutText()`, `macShortcut()` and `withShortcut()` show
  one accelerator the platform's way: `⇧⌘S`, `Strg+Umschalt+S`,
  `Ctrl+Shift+S`. New type `Platform`.
- **Closing and quitting:** `hideWindowOnClose()` keeps the app in the Dock on
  ⌘W, `onMacQuit()` saves before ⌘Q, the Dock or a logout ends the app. The
  Rust side is the new crate `uwu-macos` in this repo (from UwUNotes 0.6),
  taken as a git dependency at the release tag; the Dock reopen is a
  `RunEvent::Reopen` snippet in the docs.
- **Dock icon:** `uwu-icons` sets the app icon into Apple's grid (824 of 1024,
  superellipse, soft shadow) and writes `icon.icns` itself, 16 to 1024 px,
  checked after writing. Until now the Dock got the full-bleed tile, a size
  too big next to other apps. Also `macos/icon-1024.png` to look at.
- **Menu bar icon:** `uwu-icons --tray` also writes `tray-template.png`
  (36 px) from the mono symbol with 1.5 times thicker outlines, or from a
  hand-drawn `<app>-tray-template.svg`.
- **Liquid Glass:** rules for a macOS 26 `.icon` from Icon Composer: tile as
  background fill, Nyu and props as layers, no baked shadow.
- Styleguide: a macOS part under Fenster (the menu bar, rendered from
  `macMenuSpec()`) and under App-Icons (Dock grid and menu bar template,
  rendered with the same code as `uwu-icons`).

## 1.1.0

- UwU Sans 1.100 drops the `:3` → Nyu and `<3` → heart ligatures. They
  changed the meaning of what people typed. The Nyu (U+E000), heart (U+2665)
  and arrow (U+2190–2193) glyphs stay and show where their code point is used.
  The font has no `calt` or ligature feature any more.
- `base.css`: the `"calt" 1` on the body and the ligature switch-off for
  inputs, text areas and `[contenteditable]` are gone. Code (`code`, `pre`,
  `kbd`, `samp`, `.uwu-mono`) keeps JetBrains Mono's ligatures off.
- The font build test is now `test_shaping.py`: `:3`, `<3`, `10:30` and the
  rest shape as plain characters.
- Styleguide and docs: Nyu and the heart are characters, not ligatures.
  docs/migration.md says which app rules to delete.

## 1.0.1

- The styleguide runs under a strict Content-Security-Policy: the theme boot
  script is a file and fonts are no longer inlined as `data:` URIs. Fixes the
  blocked fonts and the flash of the wrong theme on uwu.minifyx.de/design.
- docs/color.md: how to load `bootScript()` under a CSP.

## 1.0.0

The first UwUSuite design package, built from UwUMail and UwUMirror.

- Tokens for light, dark and high contrast. Every text pair is tested against
  WCAG AA (high contrast: AAA). States get `-ink` text variants, and badges
  move to `pink-solid`.
- Tailwind v4 theme with `dark:`, `contrast-high:`, `motion-reduced:` and
  `phone:` variants. There is also a plain-CSS entry point.
- UwU Sans is the suite font, moved here from UwUMail with its build. It comes
  with JetBrains Mono and a font picker (Manrope, Rubik, DM Sans, system).
- Icon rules:
  - `<Icon>` with five sizes and their strokes.
  - The `ICONS` vocabulary on Lucide.
  - Five suite icons, with a rule check.
- Nyu:
  - The catalogue of all eight shells (from the website).
  - Face kit, ears, sticker, motion CSS.
  - The UwUSuite box icon.
- App icon template and the `uwu-icons` generator (ICO, ICNS, Store tiles,
  tray, Android/iOS).
- Components: Button, IconButton, Field, TextInput, TextArea, Select, Switch,
  Toggle, Segmented, Pill, Badge, Tag, Card, SettingRow, Hint, StatusDot,
  StatusLine, Avatar, Menu, Dialog, Toaster, Tooltip, EmptyState, Wordmark,
  TitleBar.
- Styleguide (German), published at uwu.minifyx.de/design.
