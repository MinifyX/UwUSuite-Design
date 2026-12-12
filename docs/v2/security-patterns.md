# Security patterns

Here the suite is ahead of the large systems, and 2.0 makes a catalogue of it. Material, Fluent and Polaris build for
shops and offices; the suite keeps passwords, keys, screens and mailboxes. These patterns are built anew in every app
today. All of them are **expression level 0**.

## Showing a secret (`SecretField`)

- Hidden as `••••••••••••` with a fixed length, never the real length.
- An eye button (`label="Anzeigen"`, `aria-pressed`) shows the value for 30 seconds, then hides it again. A bar shows
  the time left.
- "Kopieren" copies the value and clears the clipboard after 30 seconds if it still holds the same value. The toast says
  so: „Kopiert. Wird in 30 s gelöscht.“
- Mono type, characters in groups of four, look-alikes (0/O, 1/l/I) coloured apart: digits `accent-ink`, symbols
  `info-ink`.
- A screen reader reads "verdeckt", never the value, while it is hidden.

## Comparing a fingerprint (`Fingerprint`)

- SSH host keys, device pairing in UwUMirror, account verification in UwUAuth.
- Always three forms side by side: hex in groups of four, a randomart image and, on request, words. The randomart is
  **not** Nyu, so it never looks cute.
- States: `unknown` (neutral), `confirmed` (success with check and text), `changed` (danger, a banner over the whole
  view, the connect button becomes a secondary button).

## Sharing and access (`AccessRow`)

- Who, what, how long. Every share shows an expiry date or "unbegrenzt" in `warning-ink`.
- Public (anyone with the link) always has an icon and the word „öffentlich“, never just a colour.

## Destructive action (`ArmedButton` → package)

- Lives in one app today; 2.0 moves it into the package.
- The first press arms it (text becomes „Wirklich löschen?“, border `danger`), a second within 4 seconds acts. For more
  than one object always a dialog with the count in the button: „3 Einträge löschen“.
- An undo toast for everything that goes to the trash. Permanent deletion has no undo and says so.

## Trust indicator (`TrustBadge`)

- End-to-end encrypted, stored locally, synced through server X.
- A lock icon plus text, `meta` size, `muted`. Not green: encrypted is the normal state, not a success. Only when
  something is **not** protected does it get loud (`warning`).

## Session and lock

- Locked app: canvas with the logo Nyu (asleep, `sleepy`) and a single field. No content shows through, no blur over
  real data.
- Screen sharing running (UwUMirror, UwURDP): a red dot with „Wird geteilt“ permanently in the title bar, cannot be
  hidden.
