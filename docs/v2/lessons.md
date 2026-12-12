# Twelve lessons from years of design-system work

Each lesson has three parts: what the large systems went through, where the suite stands, and the rule 2.0 makes of
it.

## 1. Hard-coded values are debt with interest

**Experience:** Atlassian could ship dark mode only after hard-coded colours across its products were replaced with
tokens, which took a dedicated ESLint rule and codemods. Polaris and Salesforce went similar ways.
**Suite today:** "Never hex" is a rule in `tokens.css` and tested inside the package, but nothing checks it in the apps.
**2.0 rule:** a lint package (`@uwusuite/lint`) with Stylelint and ESLint rules: no hex, `rgb()` or Tailwind default
colours outside the package, no primitives in components. An error in every app's CI, not a warning.

## 2. Name by role, not by look

**Experience:** teams named tokens after colours even where the system said "primary". When the brand colour changes,
every name lies. Primer and Material 3 name strictly by function.
**Suite today:** `pink`, `pink-solid` and `pink-ink`, although a server admin can already recolour the accent. A blue
`pink` is possible.
**2.0 rule:** `accent`, `accent-solid`, `accent-ink`, `accent-tint`. The colour pink lives only in the primitives
(`pink-400` …). Old names stay as aliases for two minor versions (lesson 7).

## 3. Three tiers instead of one

**Experience:** Material 3 (ref → sys → comp), Fluent 2 (global → alias) and Carbon separate raw values from meaning.
Skip a tier and every new theme means touching every component.
**Suite today:** one tier. Dark and high contrast are four complete copies.
**2.0 rule:** primitives (ramps 50–950, theme-independent) → semantic tokens (one alias per theme) → component tokens
only where a component deliberately departs from the semantics (`toast`, `window-bar`, `stage`). See
[tokens](tokens.md).

## 4. The system guarantees contrast, not the person

**Experience:** Material 3 computes colours in the HCT space so every source colour yields a scheme with fixed contrast
steps. Systems that do not get branding requests that break AA.
**Suite today:** `contrast.test.ts` is exemplary but covers only the built-in values. An admin accent is not checked.
**2.0 rule:** the admin enters **one** colour. The package builds an OKLCH ramp from it and picks for `accent-solid` the
first step with 4.5:1 to `on-accent`, for `focus-ring` the first with 3:1 to canvas. If the colour fails, the admin sees
a preview with the corrected value before saving.

## 5. Dark mode is not inverted light

**Experience:** almost every large system redid its first dark mode. Saturation, shadows and hierarchy work differently
in the dark. Carbon introduced layer tokens that get lighter per level.
**Suite today:** solved: own values, `elevated` lighter than `surface`, darker shadows. 2.0 keeps that and names the
dark neutrals as ramp steps of their own (`plum-925` to `plum-980`).

## 6. One file everything is generated from

**Experience:** Primer (Primer Primitives), Spectrum (spectrum-tokens) and Material keep tokens as JSON and generate
every platform. Whoever copies values into Swift by hand has two systems after a year.
**Suite today:** the Known Gaps say it: "native sheets copy the hex values".
**2.0 rule:** `tokens/*.json` in DTCG format is the source. A build generates `tokens.css`, the Tailwind theme, a Swift
package (`UwUTokens`), Kotlin for Android parts and the YAML front matter of `DESIGN.md`. CI fails on hand edits to
generated files.

## 7. Never rename and change in the same release

**Experience:** Polaris v12, Carbon v11 and the move from Material 2 to 3 forced large migrations on teams. They became
bearable only through migration tools and transition periods.
**Suite today:** 1.x renamed tokens (`text-danger` → `text-danger-ink`, `--uwu-online` → `--uwu-success-ink`) in minor
releases; `migration.md` lists them by hand.
**2.0 rule:** every rename ships as an alias with `@deprecated` and a console warning in dev builds, lives for at least
**two minor versions**, and comes with a codemod (`npx uwu-migrate`). Never a value change and a rename in the same
release.

## 8. Without measuring, nobody knows whether the system is used

**Experience:** Atlassian and Primer measure the share of system components against product code. Only then can they
say where the system fails.
**Suite today:** apps sit on different package versions; `migration.md` names UwUNotes as the app that moved first.
**2.0 rule:** a script counts per app the package version, own components under `components/ui/`, raw colours and
direct `lucide-react` imports. The result is a table in the styleguide.

## 9. Missing components get rebuilt ten times

**Experience:** the first components products rebuilt around Carbon, Polaris and Fluent were tables, comboboxes and
date pickers. Home-made versions are almost never accessible.
**Suite today:** no table, although UwUSSH lists hosts, UwULock vault entries and UwUMirror devices.
**2.0 rule:** see [components](components.md): table, combobox, tree, banner and skeleton first.

## 10. Expression needs a scale, or "more" always wins

**Experience:** Material 3 Expressive and Apple's Liquid Glass both allow more form and motion, and both say where it
belongs. Without a rule every new screen gets a little louder.
**Suite today:** "playful by default, plain about safety", a good sentence without levels.
**2.0 rule:** four expression levels from 0 (plain) to 3 (stage), each with allowed tokens, Nyu moods and tone. See
[expression](expression.md).

## 11. Accessibility gets harder with scale, not easier

**Experience:** large systems keep test matrices (screen reader × platform), because a component works in VoiceOver and
not in NVDA. Primer offers themes for colour vision deficiencies.
**Suite today:** AA target, contrast tests, keyboard in menus and dialogs. Green for success and red for danger are hard
to tell apart with deuteranopia.
**2.0 rule:** status always has an icon and text (already a rule), plus a matrix NVDA/Windows, VoiceOver/macOS and iOS,
TalkBack/Android, Orca/Linux, checked off per component. A colour-blind theme is optional for 2.x.

## 12. Code is the source, docs and design files follow

**Experience:** where design files and code are maintained apart, they drift; the large systems spend a lot on syncing
them.
**Suite today:** code is the source; `DESIGN.md` says so. That is right and stays.
**2.0 rule:** `DESIGN.md`, the styleguide and the native token files are generated from the same JSON. Docs that copy
values are not allowed; they point at tokens.
