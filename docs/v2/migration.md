# Migration 1.20 → 2.0

No big bang. The large systems that switched to a new system on a fixed date spent years on the stragglers afterwards.
2.0 comes in four phases, each its own release. `n` is the first minor release that starts the work (1.21.0 already
shipped drag and drop, so `n` is 1.22 at the earliest); other features may ship in between.

> **Status 1.23.0:** Phase 1 and the accent half of Phase 2 shipped together, because the lint
> rule for renamed tokens needs the new names. Shipped: `uwu-lint` (errors for raw colours, see
> [lint](../lint.md)), the adoption report (`uwu-lint --report`), the accent tokens with `pink-*`
> as aliases, five accent presets for the person (Darstellung → Akzentfarbe), `brand-pink`,
> `uwu-codemod accent` (named `uwu-codemod`, not `uwu-migrate`), and Swift, Kotlin and DTCG output.
> Changed decision: `tokens.css` stays the source in 1.x and the DTCG files are generated from it
> (`dist/tokens/`), not the other way round; the switch waits for 2.0. Still open: primitive
> ramps, `info`, `chart-*`, density tokens, screenshot tests.

## Phase 1 · n: foundation, nothing looks different

- `tokens/*.json` in DTCG format; `tokens.css` is generated from it and identical apart from comments.
- Primitive ramps are added, every 1.x value as an anchor.
- `@uwusuite/lint` in warning mode.
- Adoption report and screenshot tests set up, with today's state as the reference.

## Phase 2 · n+1: new names as aliases

- `accent`, `accent-solid`, `accent-ink`, `accent-tint`, `info`, `focus-ring`, `chart-*`, density tokens.
- `pink`, `pink-solid` and the rest stay and point at the new names, marked `@deprecated`.
- Codemod `npx uwu-migrate accent` rewrites Tailwind classes and `var(--uwu-pink…)`.
- Swift and Kotlin output; UwULock and UwUMail Android replace copied hex values.

## Phase 3 · n+2 to n+3: new parts

- `Table`, `Combobox`, `Checkbox`, `Radio`, `Banner`, `Skeleton` as `beta`.
- `SecretField`, `Fingerprint`, `ArmedButton` as `beta`.
- `data-density`, `data-expression` and the admin accent with a ramp.
- Lint in CI as an error for new files, a warning for old ones.

## Phase 4 · 2.0: clean up

- The old `pink-*` names go (they were deprecated for two minor versions).
- Lint is an error everywhere.
- The phase-3 components become `stable`.
- `DESIGN.md` is generated entirely from the tokens.

## Order of the apps

As in [migration.md](../migration.md): one PR per app, no release of its own. New is the order by risk: first the app
with the **lowest** adoption score in the report, not the easiest one. The biggest gap shrinks first.

## What people notice

Nothing until phase 3. Then a new setting **Darstellung → Dichte**, tables instead of lists in UwUSSH and UwULock, and
plainer security dialogs. The release notes explain it in the suite's voice.
