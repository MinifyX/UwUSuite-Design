# Components

React 18.3 or 19, styled with Tailwind v4 through `tailwind.css`. They come
from UwUMail, plus the cards, setting rows, hints and status from UwUMirror.
All of them work with the keyboard, have names for screen readers and use no
raw colours.

| Component                         | What                                                                                                                       | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                          | `primary` · `secondary` (default) · `ghost` · `danger`, `sm 32` · `md 40` · `lg 48`                                        | Always a pill, `font-semibold`, press `scale(0.97)`. `busy` shows a spinner (or `busyIndicator`) and disables. `icon` takes a Lucide/suite icon. Wraps on phones instead of overflowing                                                                                                                                                                                                                                                   |
| `IconButton`                      | 36 px (`md`) or 32 px (`sm`), round                                                                                        | `label` is required: it is the name and the tooltip. `active` tints pink On a phone an invisible margin makes the target 44 px.                                                                                                                                                                                                                                                                                                           |
| `Field`                           | Label above, control, then error or hint                                                                                   | Render prop gets `(id, describedBy)`                                                                                                                                                                                                                                                                                                                                                                                                      |
| `TextInput`, `TextArea`, `Select` | 44 px, radius 10, `control` outline, pink focus ring                                                                       | `aria-invalid` turns the border red A width in `className` (`w-24`) replaces the default `w-full`.                                                                                                                                                                                                                                                                                                                                        |
| `Switch`                          | The bare on/off switch, 44 × 24                                                                                            | `label` for screen readers when no visible label points at it. `describedBy` for a description                                                                                                                                                                                                                                                                                                                                            |
| `Toggle`                          | A labelled setting with description and switch                                                                             |                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `Segmented`                       | 2–4 exclusive choices                                                                                                      | Arrow keys move the choice. `disabled` for the whole control, `disabled` per option. High contrast outlines the choice. `describedBy` points at a hint The track has a `line` ring, so it shows on canvas too; on a phone each choice is 44 px tall to the finger. `className="w-full"` spreads the choices.                                                                                                                              |
| `PresetBar`                       | Presets over a group of settings                                                                                           | `value` is `off`, `balanced`, `on` or `custom`; `onChange` only ever gets the first three. "Eigene" (`custom`) is shown and announced as chosen but can't be picked. `descriptions` gives one line per state, the current one shows below and describes the group. `labels` renames states (global presets: `{ off: "Ruhig" }`). `fill` spreads it over the width on phones.                                                              |
| `Tabs`, `TabPanel`, `useTabsId`   | The parts of a page (`line`, pink underline) or the views of a list (`segmented`)                                          | WAI-ARIA tabs: arrows, Home, End; only the picked tab is a tab stop. `idPrefix` from `useTabsId()` ties each tab to its `TabPanel`. `extra` beside the label (a `Badge`), `disabled` per tab. Tabs carry `data-tab={id}` One line that scrolls sideways (`.uwu-scroller`), the picked tab scrolls into view. With `href` on every tab they are links in a `<nav>` (`aria-current="page"`), a plain click calls `onChange` for the router. |
| `Pill`                            | A filter that is on or off, with an optional `count`                                                                       |                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `Badge`                           | Unread or pending count                                                                                                    | Hidden at 0, `999+` cap, on `pink-solid`                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Tag`                             | `neutral` · `pink` · `success` · `warning` · `danger`                                                                      | "Beta", "Neu", "Offline"                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Card`                            | Surface on canvas, hairline, radius 16, no shadow                                                                          | `icon`, `title`, `subtitle`, `aside` (a switch), `level` (title heading 2–4)                                                                                                                                                                                                                                                                                                                                                              |
| `SettingRow`                      | One settings line: label and description left, control right                                                               | As a function, the child gets `{ id, describedBy }` for its control. `disabled` fades the row, `wrap={false}` keeps a switch beside the text `stack` puts a wide control (Segmented) under the text on a phone.                                                                                                                                                                                                                           |
| `Section`                         | A part of a page: uppercase group title, `lead`, `actions`, then the content with an even gap                              | The title names the section (`aria-labelledby`). `h3` by default, `level={2}` directly under the page title                                                                                                                                                                                                                                                                                                                               |
| `Hint`                            | A short note: `info` · `warning` · `danger` · `success`                                                                    |                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `StatTile`                        | One number on an overview: icon, value, label, `note`                                                                      | `tone` colours only the icon; the note says what is wrong                                                                                                                                                                                                                                                                                                                                                                                 |
| `ProgressBar`                     | `share` 0…1: `progress` (pink) or `usage` (thin, amber > 75 %, red > 90 %)                                                 | `label` makes it a `progressbar`; without it, it is hidden from screen readers                                                                                                                                                                                                                                                                                                                                                            |
| `UploadButton`                    | Drop zone pill: idle (dashed) · file over (swells, pink) · `uploading` (fills, name, %) · `done` (accent, check) · `error` | `onFiles` gets the files; the app uploads and sets `status`, `progress` 0…1 and `fileName`. Click or Enter opens the picker. A hidden `<progress>` and a polite status line speak for screen readers                                                                                                                                                                                                                                      |
| `ResizeHandle`                    | The gap between two columns that drags the left one                                                                        | A separator: ← → (Shift ×4), Home, End, Enter or double-click resets; `keyedWidth` for own handles                                                                                                                                                                                                                                                                                                                                        |
| `StatusDot`, `StatusLine`         | `online` (mint) · `connecting` (pink pulse) · `offline` (grey) · `error` (amber) · `danger` (red)                          | Always with text that says the same                                                                                                                                                                                                                                                                                                                                                                                                       |
| `Avatar`                          | A picture, or a blobatar from `seed` (moves on hover); `AvatarBlob` for own circles                                        | `avatarColor(seed)` is stable per address                                                                                                                                                                                                                                                                                                                                                                                                 |
| `Menu`                            | Popup list of actions, `separator`, `{ heading }` sections, `danger`, icons                                                | Escape, outside click and arrow keys work. A `{ heading: "…" }` entry starts a labelled section (`role="group"`) up to the next heading. Long menus scroll (max `min(75vh, 520px)`); apps add no own max-height Opens in the top layer (popover) where the engine has it, so no transformed or clipping ancestor covers it.                                                                                                               |
| `Dialog`                          | Native `<dialog>`: `sm 420` · `md 560` · `lg 860` · `viewer 1200`, radius 22                                               | `tone="warning"` for destructive questions, `footer` (primary last; on phones the buttons share the row and wrap). Full screen on phones (except `sm`), `held` while an app lock covers the window. Dialogs opened from inside another stack: Escape closes only the innermost. Without `title`, `labelledBy` names it by a heading of its own. `describedBy` points at the text that explains the question                               |
| `Toaster` + `createToasts()`      | Bottom centre (top on phones), inverted                                                                                    | 5 s info, 9 s error, at most 4, optional action                                                                                                                                                                                                                                                                                                                                                                                           |
| `Tooltip`                         | For inline text (names, addresses)                                                                                         | Buttons use their `title` instead `wrapsControl` for a button or link (no own tab stop, describes the child; give the button `title=""`), `side="right"` in a vertical rail.                                                                                                                                                                                                                                                              |
| `EmptyState`                      | Nyu scene, title, body, action                                                                                             | `compact` for dense places                                                                                                                                                                                                                                                                                                                                                                                                                |
| `Wordmark`                        | Nyu + "UwU" in `pink-solid` + product, weight 800, -0.02em                                                                 | `hop` number makes Nyu hop once                                                                                                                                                                                                                                                                                                                                                                                                           |
| `TitleBar`, `TitleBarAction`      | See [window.md](window.md)                                                                                                 |                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Receipts (UwUMail „Belege“)

`src/components/Receipt.tsx`, built on `Card`, `Pill`, `Tag`, `Hint` and `Dialog`. They take the
server's Receipt object (`ReceiptData`: `kind`, `amount` in minor units, `currency`, `payee`,
`method`, `transactionId`, `date`, `business`, `invoice`), a `locale` for `Intl` and `labels`
(a `Partial<ReceiptLabels>`, German defaults in `RECEIPT_LABELS_DE`, `{amount}`-style placeholders).

- `ReceiptCard`: on a mail. "26,00 € an … · bezahlt per PayPal", date and a copyable transaction id
  (`onCopy`, default the browser clipboard), the "Geschäftlich" toggle (`onBusinessChange`,
  `aria-pressed`), "Zum Paket" (`shipmentHref` or `onShowShipment`), "Rechnung (PDF)" (`invoiceHref`
  or `onOpenInvoice`). A refund reads "+12,99 € zurück von …" with the tag "Erstattung".
- `ReceiptRow`: one line for the parcel view and the Belege list; `showPayee`, `aside` (menu, badge).
  Invoice and business are tags with icon and word.
- `ReceiptMonthHeader`: month (`YYYY-MM`) as a heading and its `total`.
- `ReceiptPurgeBadge`: "Wird endgültig gelöscht am …" from `purgeAfter`.
- `ReceiptDeleteDialog`: deleting a business receipt asks twice: GoBD warning and "Trotzdem
  löschen", then a box "anderweitig gesichert" that unlocks "Endgültig in den Papierkorb (30 Tage)"
  (`graceDays`). Starts on "Abbrechen", step 2 focuses the box, `aria-describedby` names the warning.
- `formatAmount(minor, currency, locale, signed?)`, `formatDay(value, locale, options?)`: the
  currency's own decimals (JPY has none); `YYYY-MM-DD` is read as a calendar day, not shifted.

The component words (close, minimize, …) come from `UwuLabels`. German is the
default, `labels="en"` gives English, or pass your own.

## Shape, space, elevation

| Element                                   | Radius                    |
| ----------------------------------------- | ------------------------- |
| Buttons, pills, badges, switches, avatars | 999 px (pill)             |
| Inputs                                    | 10 px (`rounded-control`) |
| Cards, panes                              | 16 px (`rounded-card`)    |
| Menus, toasts, list rows                  | 16 px (`rounded-2xl`)     |
| Dialogs                                   | 22 px (`rounded-dialog`)  |
| Small chips, code                         | 8 px (`rounded-small`)    |

- **Space:** one 4 px scale (`--uwu-space-1…10`, Tailwind's spacing). A value
  that is not on it is a mistake.
- **Elevation:** shadows only for what floats: menus, dialogs, toasts,
  popovers (`shadow-float`). Primary buttons get `shadow-primary`. Cards have a
  hairline, never a shadow.
- **Focus:** `:focus-visible` gets a 3 px opaque `pink-solid` ring
  (`--uwu-focus`, 3:1 on every surface; black or white in high contrast). Never
  remove it without a replacement. A primary button swaps its own shadow for
  the ring while focused (`focus-visible:shadow-focus`).

## Layout patterns

- **Canvas and cards:** grey-pink canvas, white surfaces on top. Lists are
  rounded rows with a small gap and no dividers. Hover tints `pink-tint/45`,
  selected is `pink-tint`.
- **Sidebar:**
  - Rows are 36 px, `rounded-xl` and `text-[13.5px]`. Active is
    `bg-pink-tint font-semibold text-pink-ink`.
  - Group titles are 12 px uppercase `text-muted`.
  - The sidebar is 240–264 px and becomes a drawer below 1024 px (web) or
    700 px (apps).
- **Settings:**
  - A dialog (`lg`) with a 170 px nav on the left (active is `pink-tint`) and
    `SettingRow`s on the right. The About page comes last.
  - Groups:
    - **Allgemein:** language, startup, log.
    - **Darstellung:** design, contrast, animations, font, tone.
    - Then app-specific groups.
- **Tabs:**
  - Top tabs for parallel things (streams, sessions). A tab has a device icon
    with a state dot, a title and a close button on hover.
  - Active tabs show a pink top inset (`inset 0 2px 0 var(--uwu-pink)`).
- **Phone:**
  - `phone:` means below 700 px. The iPhone, iPad and Android apps use the
    mobile components instead; see [mobile.md](mobile.md).
  - Toasts move to the top and dialogs go full screen.
  - The sidebar slides in from the left (`animate-drawer`) and details from the
    right (`animate-screen-in`).
- **Helper classes** (in `base.css`):
  - `.uwu-scroller`: a row that scrolls sideways (chips, filters) and fades at
    the edges that have more; without scroll-driven animations its thin
    scrollbar stays visible.
  - `.uwu-bare-field`: a row with a frameless input (To, Subject) shows the
    focus as a pink line along its bottom instead of a ring around the input.
  - `<details class="uwu-disclosure">`: a chevron instead of the browser's
    triangle.
  - Checkboxes, radios and sliders take `accent-color: pink-solid` on their
    own; search fields hide the engine's clear button.
- **Selection:** desktop apps put `uwu-app` on `<body>`. Only inputs, content
  and `.selectable` can be selected.

## Writing a new component

Write it in this package first, from tokens and existing components. Then
check four things:

- It works with the keyboard.
- It has names for screen readers.
- It works in a phone layout.
- It works in dark, high contrast and reduced motion.

Add a styleguide example and a test. Release a minor version and bump the apps.
