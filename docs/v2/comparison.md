# Comparison with the large systems

Rated against `@uwusuite/design` 1.20.0. **Strong:** on par with or ahead of most references. **Partial:** present,
but without the safeguards the large systems added after years. **Gap:** missing.

| Topic                   | How the large systems do it                                                                                 | UwUSuite 1.20                                                                        | Rating                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------- |
| Token tiers             | Material 3: reference → system → component. Fluent 2: global → alias. SLDS 2: global styling hooks.         | one flat tier with role names and hex values                                         | **Gap**                          |
| Naming by role          | Material `primary`, Primer `accent`, Carbon `interactive`                                                   | mixed: roles (`surface`, `ink`) and colours (`pink`, `pink-solid`)                   | **Partial**                      |
| Dynamic colour/branding | Material 3 builds a full scheme with guaranteed contrast from one colour                                    | a server admin can set an accent; high contrast wins, otherwise unchecked            | **Partial**                      |
| Dark mode               | Atlassian and Polaris could ship it only after every hard-coded colour became a token, a multi-year project | first-class from the start, tests over every pair                                    | **Strong**                       |
| High contrast           | Fluent: Windows contrast themes. Primer: high contrast and colour-blind themes                              | own light and dark themes at 7:1, `forced-colors` handled                            | **Strong**; colour-blind missing |
| Contrast as a test      | mostly lint or docs, rarely a test over every pair                                                          | `contrast.test.ts` over every pair in four themes                                    | **Strong**                       |
| Platform fit            | Spectrum: desktop and mobile scales. Apple HIG: Dynamic Type, Liquid Glass. Material 3 on Android           | title bar per OS, native macOS menus, Liquid Glass on iOS 26, Material 3 on Android  | **Strong**                       |
| Native export           | Primer, Spectrum, Material: tokens as JSON, generated for iOS, Android and web                              | CSS/Tailwind only; native sheets copy hex values (Known Gaps in `DESIGN.md`)         | **Gap**                          |
| Density                 | Carbon: table sizes xs–xl. Fluent 2: sizes per control. Spectrum: scales                                    | one density; `compact` only on `EmptyState`                                          | **Gap**                          |
| Data visualisation      | Carbon: categorical colours in a fixed, tested order. Atlassian and Polaris: chart tokens                   | six account colours, no chart palette                                                | **Gap**                          |
| Component coverage      | 50–100 components, tables and comboboxes first                                                              | 23 desktop + mobile; no table, combobox, tree or date picker                         | **Partial**                      |
| Patterns                | Polaris, Carbon, GOV.UK: empty states, errors, forms, onboarding                                            | empty states (Nyu scenes), settings, confirmation; the rest lives in apps            | **Partial**                      |
| Content and tone        | Polaris, Atlassian, Material: content design as its own discipline                                          | tone rules, two tones, i18n rules, typography in copy                                | **Strong**                       |
| Motion                  | Material 3 Expressive: spring physics as tokens. Fluent: curves per intent                                  | three durations, one spring, reduced motion                                          | **Partial**                      |
| Lifecycle               | Primer: alpha → beta → stable → deprecated. Polaris and Carbon: migrators and codemods                      | changelog, migration doc, renames without an alias period                            | **Gap**                          |
| Lint against raw values | Atlassian: ESLint rule requiring tokens. SLDS Linter                                                        | the rule is written down ("never hex") and tested inside the package, not in apps    | **Partial**                      |
| Visual regression       | screenshot diffs per component and theme are standard in large systems                                      | none                                                                                 | **Gap**                          |
| Measuring adoption      | Atlassian and Primer measure how much product code uses the system                                          | not measured; apps sit on different versions                                         | **Gap**                          |
| Agent readability       | a recent topic                                                                                              | `DESIGN.md` in Google's format, prompt cheatsheet                                    | **Strong**, ahead                |
| Brand vs product        | Atlassian and Material separate brand and product expression                                                | the website sticker sheet is separate from the apps, but without a rule between them | **Partial**                      |

## What follows

The suite is further ahead on **accessibility, themes and platform fit** than many large systems were in their early
years. Almost all gaps sit where the large systems only got hurt once they had many teams and many years:
**architecture, lifecycle, measuring**. Those are cheap while there are ten apps and one maintainer, and expensive once
there are thirty.
