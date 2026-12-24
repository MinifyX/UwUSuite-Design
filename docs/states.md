# States

What an app shows between "nothing yet" and "done", and in the situations every app of the suite
runs into sooner or later. The parts are in [motion.md](motion.md#states-and-timing-124); this page
says when to use which. UI copy is German, as everywhere.

## Waiting

| How long             | Show                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------ |
| under 400 ms         | nothing; the button stays pressed (`aria-busy`)                                            |
| 400 ms to about 10 s | a `<Skeleton>` where the shape is known (lists, cards), else a spinner; at least 500 ms    |
| over 10 s or unknown | a `ProgressBar` with what is happening („Lade 3 von 12 Ordnern …“) and Abbrechen if it can |

- `useDelayedVisible(busy)` does the first two rows. Never show a skeleton for an empty result:
  once the answer is there, show the `EmptyState`.
- Keep what is already on screen while refreshing; a skeleton only replaces nothing.
- The container gets `aria-busy="true"`; announce the result, not the waiting.

## Pictures

A picture never moves what is around it. This holds for apps and websites.

- **The place is there first.** Every `<img>` and `<video>` has `width` and `height` (or its box a fixed
  `aspect-ratio`), so the page is laid out before the first byte arrives.
- **A soft shimmer fills the place** in the shape and corner radius of the picture: the neutral of `uwu-skeleton` with a
  gentle sheen passing over it. No spinner, no loading bar, no percentage, no half-drawn picture.
- **Then the picture fades in** over 350 ms. A picture from the cache is simply there, without shimmer or fade.
- Only pictures near the screen shimmer; it stops as soon as they are loaded or fail. A failed picture keeps its place
  and shows its `alt` text.
- Cutouts, logos and icons keep their place too, but without a visible box.
- With reduced motion the place is a still, quiet tint.

## Lists that change

- A row that arrives on its own (sync, a new mail) gets `data-uwu-new` for one render. Don't move
  the row the person is reading: insert above the viewport without scrolling the view.
- Deleting runs `leave()`, then the list closes the gap (`useFlip`). Delete at once and offer
  **Rückgängig** in a toast (10 s, held while hovered) instead of asking first; ask first only when
  it can't be undone (Papierkorb leeren, Konto entfernen).

## Selecting many

- Ctrl/Cmd-click adds one, Shift-click a range, Ctrl/Cmd+A everything in the list, Esc clears. On
  phones a long press starts selection mode; then a tap toggles.
- As soon as one more than the open item is selected, the toolbar turns into the selection bar:
  „3 ausgewählt“, the actions that work for all, and Auswahl aufheben. Actions that don't work for
  every selected item are disabled with a tooltip why, not hidden.
- Rows show a checkbox while selecting; selected rows use `accent-tint`, the focused one also the
  focus ring. Drag and drop moves the whole selection (`startDrag({ count })`).

## Forms

- Check a field when it loses focus, never while typing; once it showed an error, check on every
  change so the error goes away as soon as it is fixed.
- On submit, move focus to the first field with an error and keep the others marked. The error
  sits under the field (`Field` `error`), names the fix („Mindestens 8 Zeichen“), and is linked
  with `aria-describedby`.
- `animate-wiggle` only for a submit that can't go through, once, and never under reduced motion.
- Keep what was typed after an error, including on the server's answer.

## Offline and sync

- Offline is a state, not an error: a quiet `Hint` at the top („Offline – Änderungen werden
  gespeichert und später übertragen“), editing keeps working, a small dot on items not yet synced.
- Coming back: sync without a message, unless something failed.
- Conflict (the same note changed on two devices): never pick a winner silently. Keep both, show
  „Auf zwei Geräten geändert“ with the two versions side by side and Diese behalten · Beide
  behalten; until then the newer one is shown with a warning dot.

## Notifications and the tray

- System notifications only for things that happen while the person is elsewhere (a new mail, a
  finished upload, an expiring certificate). Never for something the person just did; that is a
  toast.
- Title: what happened, body: the one detail that matters, one action at most. Respect the system's
  do-not-disturb and the app's own setting per kind.
- Tray icon states (template icons from `uwu-icons --tray`): normal, attention (a dot, never a
  number above 9: „9+“), syncing (the dot pulses only while it lasts), error (an exclamation mark,
  the menu says what and how to fix it). Never animate the tray icon for more than the sync.

## Updates and „Was ist neu“

- Download in the background; then a quiet line in the settings or title bar („Update bereit –
  beim nächsten Start“) and Jetzt neu starten. Never interrupt work with a dialog.
- „Was ist neu“ once after an update that changed something visible, as a `Dialog` with at most
  three points, a picture each if it helps, and Los geht's. Nothing for bug-fix releases. Reachable
  later from Hilfe.
- A forced update (a security fix the server requires) says why in one sentence and has one button.

## Window states

- An inactive window mutes its accent (`useWindowActive`). Don't pause work in the background.
- Print views use `print.css`; give print-only layouts `data-uwu-no-print` on the chrome they hide.
