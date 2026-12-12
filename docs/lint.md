# Lint, codemod and token export

Three tools that come with the package (1.23). They keep the apps on the system without anyone
having to review every class name.

## uwu-lint

```sh
pnpm exec uwu-lint            # checks src/
pnpm exec uwu-lint src web    # other folders
pnpm exec uwu-lint --report   # the adoption numbers, never fails
```

Add it to the app's `lint` script next to eslint. Errors fail the run, warnings do not.

| Rule               | Level   | Finds                                                                        |
| ------------------ | ------- | ---------------------------------------------------------------------------- |
| `raw-colour`       | error   | `#ff4d8d`, `rgb(…)`, `oklch(…)` and the other colour functions in code       |
| `tailwind-palette` | error   | Tailwind's own palette: `text-gray-500`, `bg-rose-50`, `hover:border-sky-7…` |
| `arbitrary-colour` | error   | `bg-[#123456]`, `text-[rgb(…)]`                                              |
| `stage-in-app`     | error   | stickers, tape and the dot grid (level 3) in app code                        |
| `black-white`      | warning | `text-white`, `bg-black`: they ignore the theme                              |
| `deprecated-token` | warning | the pink names renamed in 1.23 (`bg-pink-solid`, `--uwu-pink-ink` …)         |

Comments are skipped. Settings live in the app's `package.json`:

```json
"uwuLint": {
  "ignore": ["src/editor/themes.ts", "**/legacy/**"],
  "off": ["black-white"],
  "website": true
}
```

- `ignore`: files whose colours are content, not UI (a code highlighting theme, colours a user
  picked, test fixtures). Prefer this to disabling lines.
- `website: true` allows the level 3 styles; only the website and the styleguide set it.
- One line: `// uwu-lint-disable-line raw-colour`, or `uwu-lint-disable-next-line` above it. A file:
  `/* uwu-lint-disable-file */`. Without a rule name every rule is off.

A colour the app really needs and the package lacks is a token proposal, not a disabled line.

## uwu-codemod

```sh
pnpm exec uwu-codemod accent --dry   # list the files it would change
pnpm exec uwu-codemod accent         # rewrite src/
```

`accent` rewrites the pinks to the accent: `bg-pink-solid` → `bg-accent-solid`,
`hover:text-pink-ink` → `hover:text-accent-ink`, `var(--uwu-on-pink)` → `var(--uwu-on-accent)`.
It leaves `account-pink`, `avatar-pink` and `brand-pink` alone and runs twice without harm. It also
reads `.rs` files, so a server that writes `branding.css` gets the new names too. Look at the diff:
a logo or brand art drawn in CSS has to stay pink whatever the accent, and belongs on
`--uwu-brand-pink` / `--uwu-brand-pink-solid`.

## Token export

`pnpm build` writes `dist/tokens/` from `tokens.css`, which stays the source in 1.x:

| File                                                      | For                                                               |
| --------------------------------------------------------- | ----------------------------------------------------------------- |
| `light.tokens.json`, `dark…`, `high-light…`, `high-dark…` | tools that read the DTCG format (Figma plugins, Style Dictionary) |
| `UwUTokens.swift`                                         | SwiftUI: `UwUTokens.Dark.accentSolid`                             |
| `UwUTokens.kt`                                            | Jetpack Compose: `UwUTokensLight.canvas`                          |

They are exported as `@uwusuite/design/tokens/<file>`. Never edit them; change `tokens.css` and
rebuild. Values that only make sense in CSS (`calc()`, shadows, the platform type points) are left
out.
