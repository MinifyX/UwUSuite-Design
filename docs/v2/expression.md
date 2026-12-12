# Expression levels

The suite wants to be cute **and** trustworthy. Until now one sentence handled that: playful by default, plain when it
matters. 2.0 turns it into four levels. Every view and every message has exactly one.

| Level | Name     | Where                                                                           | Colour                                                       | Nyu                  | Tone                                         | Motion                     |
| ----- | -------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------- | -------------------------------------------- | -------------------------- |
| **0** | Plain    | deleting, sharing, permissions, keys, passwords, payment, errors that lose data | neutrals + status; accent only for focus and the main action | never                | always neutral, even when "Verspielt" is set | `ease-standard`, no spring |
| **1** | Tool     | lists, editors, terminals, settings: the daily work                             | neutrals, one accent for selection                           | in the logo only     | the person's setting                         | spring, short              |
| **2** | Friendly | empty states, onboarding, success, offline, not found                           | accent tints, Nyu colours                                    | scene with a mood    | playful with kaomoji if set                  | hop, blink                 |
| **3** | Stage    | website (sticker sheet), release pages, installers, splash                      | tape, sticker edge, `display` type                           | large, many stickers | playful                                      | ticker, sticker tilt       |

## Rules

- **The lowest level wins.** An empty trash is level 2; the "Endgültig löschen" button inside it stays level 0.
- **Level 0 overrides the tone setting.** That was rule 4 of [tone](../tone.md); now it has a name code can check:
  `<Section expression={0}>` sets `data-expression="0"`, inside which `Nyu` renders nothing and `t()` always picks the
  neutral string.
- **Level 3 stays outside the apps.** Lint rejects `sticker.css`, the tape colours and `display` in app code.
- **Mascot off** (admin switch) turns level 2 into level 1 with an icon instead of Nyu.

## Why

Material 3 Expressive allows much more shape and motion, and says where it belongs. Apple puts Liquid Glass only on the
floating layer, never on content. Both show that expression without a place makes a system louder with every new
screen. For a suite that keeps passwords and keys, that is the direct way to lose trust.

## Examples (German UI copy)

| Situation        | Level | Text                                                                                     |
| ---------------- | ----- | ---------------------------------------------------------------------------------------- |
| Vault is empty   | 2     | Noch keine Einträge. Zeit für das erste Passwort (｡•̀ᴗ-)✧                                 |
| Delete an entry  | 0     | „GitHub“ endgültig löschen? Das lässt sich nicht rückgängig machen.                      |
| New SSH host key | 0     | Der Schlüssel von „nas“ hat sich geändert. Verbinde dich nur, wenn du das erwartet hast. |
| Mail sent        | 2     | Und weg ist sie ✉︎ ~                                                                      |
| Settings         | 1     | Darstellung                                                                              |
