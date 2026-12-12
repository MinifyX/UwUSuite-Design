# Token architecture

## Three tiers

| Tier          | Example                                            | Who may use it      | Changes with the theme   |
| ------------- | -------------------------------------------------- | ------------------- | ------------------------ |
| 1 · Primitive | `pink-600`, `plum-50`, `sky-500`                   | token files only    | no                       |
| 2 · Semantic  | `accent-solid`, `surface`, `danger-ink`, `chart-3` | apps and components | yes, one alias per theme |
| 3 · Component | `toast`, `window-bar`, `stage`                     | that one component  | yes                      |

Tier 3 exists only where a component deliberately departs from the semantics, such as the toast that inverts the theme.
Carbon and Material learned that a component token for **every** property of every component is more than anyone can
maintain. 2.0 keeps tier 3 small.

## Ramps

Each primitive ramp has steps 50–950, computed in **OKLCH** with even lightness steps. The 1.20.0 values are set as
anchors, so nothing changes visibly:

| Ramp                      | Anchors from 1.20                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `pink`                    | 100 = pink-tint, 200 = pink-tint-strong, 400 = pink, 600 = pink-solid, 650 = pink-solid-hover, 700 = pink-ink                         |
| `plum`                    | 25 = elevated, 50 = canvas, 100 = hairline, 200 = border, 400 = faint, 500 = control, 600 = muted, 900–980 = dark surfaces, 975 = ink |
| `green` · `amber` · `red` | 100 = tint, 500/600 = dot, 700 = ink                                                                                                  |
| `violet` · `sky`          | new; account, chart and info colours                                                                                                  |

**Rule of thumb for text on white:** step 700 reaches at least 5:1 in every ramp. Step 600 reaches 4.5:1 in pink, plum,
red, violet and sky, but not in green (4.4:1) or amber (4.0:1); there 700 is the first text step.

## Naming

- Semantic names describe the **role**: `accent`, not `pink`.
- Fixed suffixes: none = dot, icon, fill without text · `-ink` = text · `-tint` = background · `-solid` = fill with
  text · `on-…` = text on `-solid`.
- States go last: `accent-solid-hover`, not `hover-accent`.
- No numbers in semantic names except ordered series (`chart-1` … `chart-8`, `space-1` … `space-10`).
- The CSS prefix stays `--uwu-`: `--uwu-accent-solid`.

## The admin accent

Server admins can set an accent in `branding.css` today. In 2.0:

1. The admin picks **one** colour.
2. The package builds a ramp with the same lightness curve as `pink`.
3. `accent-solid` is the lightest step with 4.5:1 to `on-accent`; `accent-ink` the lightest with 4.5:1 on canvas;
   `focus-ring` the lightest with 3:1.
4. High contrast still overrides the admin (`html:root[data-contrast="high"]`).
5. Nyu and the app icons stay pink. The accent colours the controls, never the brand.

This is Material 3 dynamic colour inside the suite's fixed frame: one accent, the warm neutrals stay.

## Source and output

```
tokens/
  primitives.json        tier 1, DTCG ($value, $type)
  semantic.light.json    tier 2, aliases {color.pink.600}
  semantic.dark.json
  semantic.hc-light.json
  semantic.hc-dark.json
  component.json         tier 3
  dimensions.json        space, radius, size, z, duration, easing
→ dist/tokens.css         --uwu-* as today
→ dist/tailwind.css       Tailwind v4 theme
→ dist/UwUTokens.swift    Swift package for native sheets (macOS, iOS)
→ dist/UwUTokens.kt       Android
→ DESIGN.md (YAML head)   for agents
```

Generated files start with `/* generated – do not edit */`, and CI compares them with the checked-in copies. The draft
files in [`tokens/`](tokens/) follow this layout (without `component.json` yet).

## Motion tokens

| Token             | Value                          | Use                                       |
| ----------------- | ------------------------------ | ----------------------------------------- |
| `duration-fast`   | 150 ms                         | colour, hover                             |
| `duration-base`   | 200 ms                         | switches, fading in                       |
| `duration-enter`  | 220 ms                         | toast, drawer coming in                   |
| `duration-count`  | 600 ms                         | count-up, bars, charts growing            |
| `duration-reveal` | 480 ms                         | the circle reveal                         |
| `duration-leave`  | 160 ms                         | leaving is faster than coming (1.24)      |
| `duration-theme`  | 240 ms                         | theme and accent cross-fade (1.24)        |
| `stagger-step`    | 40 ms                          | between staggered items, max. 8           |
| `delay-*`         | 200–700 ms                     | tooltip, submenu, preview, spinner (1.24) |
| `ease-out`        | `cubic-bezier(.2,.9,.3,1)`     | default                                   |
| `ease-pop`        | `cubic-bezier(.2,.9,.3,1.3)`   | popups, a little overshoot                |
| `ease-spring`     | `cubic-bezier(.34,1.56,.64,1)` | small spring, levels 1–3                  |
| `ease-standard`   | `cubic-bezier(.2,0,0,1)`       | proposed: level 0, no overshoot           |

Correction: the first draft of this page listed six motion tokens and called the system thin. 1.x
already had count, reveal, stagger, `ease-out` and `ease-pop`, plus `revealFrom`, `CountUp`,
`NavIndicator`, drag and drop with FLIP and the mobile platform timings (docs/motion.md).

Expression level 0 (plain) never uses `ease-spring`.
