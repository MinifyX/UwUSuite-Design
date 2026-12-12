# Charts and data

UwUMirror shows statistics, UwULock password health, the server UIs storage and connections. There is no palette for
that yet, so apps reach for the six account colours or Tailwind defaults.

## Categorical

`chart-1` to `chart-8` come in a **fixed order**. Carbon learned that a free order puts two similar colours side by
side. The order alternates warm and cool hues and light and dark steps, so neighbouring series stay apart with colour
vision deficiencies too. A test with simulated deuteranopia and protanopia belongs in `contrast.test.ts`.

| Token     | Light        | Dark         |
| --------- | ------------ | ------------ |
| `chart-1` | `pink-600`   | `pink-300`   |
| `chart-2` | `sky-500`    | `sky-400`    |
| `chart-3` | `amber-500`  | `amber-300`  |
| `chart-4` | `violet-600` | `violet-300` |
| `chart-5` | `green-600`  | `green-300`  |
| `chart-6` | `plum-700`   | `plum-300`   |
| `chart-7` | `sky-800`    | `sky-200`    |
| `chart-8` | `red-800`    | `red-200`    |

All reach at least 3:1 against canvas and surface (WCAG 1.4.11). In high contrast they move two steps further out.

## Rules

- **From four series on:** label lines directly or add patterns to areas. A legend alone is not enough.
- **Status colours are not chart colours.** Red in a chart otherwise reads as "error". Use `danger` only when the value
  really is a failure (failed connections).
- **Sequential:** the `pink` ramp 100–800 for heat maps and amounts.
- **Diverging:** `sky-700` → `plum-100` → `pink-700` for above and below a mean.
- **Numbers:** tabular figures (`font-variant-numeric: tabular-nums`), German format (`1.234,5`), a narrow no-break space
  before units.
- **Every chart has a table behind it,** for screen readers and for copying.
- **More than eight categories?** Then it is no longer a categorical chart. Group, or use a table.
