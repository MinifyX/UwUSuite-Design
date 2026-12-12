# UwUSuite Design 2.0 (proposal)

**Cute, calm and trustworthy, built like a system that has to last ten years.**

> Status: **draft**. Nothing here ships yet. The package (`src/`, `DESIGN.md`) stays the source of truth; what is
> decided moves from here into `docs/` and `DESIGN.md`, release by release (see [migration](migration.md)).

This is the plan for the next major version of `@uwusuite/design`. It starts from **1.20.0** (371 CSS tokens, 23
desktop components, the mobile layer for iOS and Android, contrast tests in four themes, `DESIGN.md` for agents; 1.21.0 added drag and drop since, which changes none of the
findings) and
compares it with the systems of the large vendors: **Google Material 3, Apple Human Interface Guidelines, Microsoft
Fluent 2, IBM Carbon, Adobe Spectrum 2, Salesforce SLDS 2, Atlassian Design System, Shopify Polaris and GitHub
Primer**.

Those systems learned their rules over years, mostly through expensive mistakes: dark mode that turned up thousands of
hard-coded colours, renames without a transition period, components every team rebuilt differently, themes that became
accessible years late. 2.0 takes those lessons on **before** the suite is big enough for them to hurt.

## What stays

The character does not change. Anyone who knows 1.x recognises 2.0 at once.

- **One accent:** pink in two strengths. `accent` (#ff4d8d) for dots, selection and the logo; `accent-solid` (#e11d74)
  for every fill that carries text and for the focus ring.
- **Warm neutrals with a pink cast:** canvas #f8f4f6, ink #1c1420 (plum black), never pure grey.
- **Depth from tone, not shadow:** canvas → surface → elevated, hairlines instead of shadows. Only what floats casts a
  shadow.
- **Pills where you click,** 16 px cards where you read.
- **UwU Sans**, bundled, never loaded from the network.
- **Nyu**, the sticker cat whose body is each app's object.
- **Four first-class themes:** light, dark, high contrast light and dark, plus reduced motion.

Every 1.20.0 colour value is kept as an **anchor** in the new ramps (`pink-600` is exactly #e11d74, `plum-50` exactly
#f8f4f6). The change is architecture, not looks.

## What is new

| Area               | 1.20.0                           | 2.0                                                              | Prior art                            |
| ------------------ | -------------------------------- | ---------------------------------------------------------------- | ------------------------------------ |
| Token architecture | one flat tier of hex values      | primitives → semantic → component, aliases instead of copies     | Material 3, Fluent 2, Carbon, SLDS 2 |
| Naming             | by colour (`pink-solid`)         | by role (`accent-solid`); old names as aliases                   | Primer, Material 3                   |
| Admin accent       | one colour, contrast unchecked   | a whole ramp from one colour, contrast enforced                  | Material 3 dynamic colour            |
| Source format      | CSS + Tailwind                   | DTCG JSON as source; CSS, Tailwind, Swift and Kotlin generated   | DTCG, Primer Primitives, Spectrum    |
| Density            | one                              | compact · default · touch                                        | Carbon, Fluent 2, Spectrum           |
| Charts             | no palette                       | 8 categorical colours in fixed order, sequential, diverging      | Carbon, Atlassian, Polaris           |
| Status             | success · warning · danger       | plus `info`; status never by colour alone                        | Primer, Polaris                      |
| Expression         | "playful, plain when it matters" | four defined expression levels                                   | Material 3 Expressive, Apple HIG     |
| Security patterns  | scattered across apps            | a pattern catalogue (secrets, fingerprints, sharing, deleting)   | none: the suite's own                |
| Lifecycle          | changelog                        | status per component, deprecation window, codemods               | Primer, Polaris, Carbon, Atlassian   |
| Quality            | contrast and unit tests          | plus screenshot diffs, lint against raw values, adoption numbers | Atlassian, Primer, SLDS Linter       |

## Files

1. [Comparison with the large systems](comparison.md): where the suite stands, topic by topic.
2. [Twelve lessons](lessons.md): what went wrong for the large systems and the rule 2.0 makes of it.
3. [Token architecture](tokens.md): three tiers, naming, admin accent, native export. Draft tokens in
   [`tokens/`](tokens/) (DTCG format).
4. [Expression levels](expression.md): how playful, where.
5. [Density and platforms](density-and-platforms.md).
6. [Charts and data](charts.md).
7. [Security patterns](security-patterns.md).
8. [Components 2.0](components.md): what is missing and what comes first.
9. [Governance](governance.md): lifecycle, versions, contributions, measuring.
10. [Migration 1.20 → 2.0](migration.md): in phases, no big bang.

## The draft tokens

| File                                          | Content                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| [`primitives.json`](tokens/primitives.json)   | tier 1: ramps `pink`, `plum`, `green`, `amber`, `red`, `violet`, `sky`    |
| `semantic.{light,dark,hc-light,hc-dark}.json` | tier 2: 42 semantic colours per theme, aliases such as `{color.pink.600}` |
| [`dimensions.json`](tokens/dimensions.json)   | space, radius, sizes (density), z-layers, durations, easings              |

Every text pair reaches 4.5:1 (7:1 in high contrast) and every mark 3:1 against canvas and surface in its theme;
`on-accent` on `accent-solid` is 4.54:1 light, 7.59:1 dark. These numbers were computed for the draft. Once the tokens
move into `src/`, `tests/contrast.test.ts` has to prove them.
