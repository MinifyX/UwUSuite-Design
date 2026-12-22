# App icons

Since 2.7 the icons are stickers without Nyu, drawn by
[`brand/app-icons-v2/generate.mjs`](../brand/app-icons-v2/README.md): one thing per app that shows
what it does, soft pastel pink (no magenta) with light from the top, a dark outline and a white
die-cut edge. UwUSuite, UwUAuth and UwUSync still have the old icon with the vector Nyu.

Every app has five files in its `brand/` folder:

| File                           | What                                                                       | Used for                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `<app>-app-icon.svg`           | The sticker on the pastel tile, with sparkles or heart                     | macOS Dock (`icon.icns`, set into Apple's grid), Windows Store tiles, Android, iOS, website, GitHub, favicon |
| `<app>-taskbar-icon.svg`       | The sticker alone, no tile, white die-cut edge                             | Windows taskbar, window icon, Linux menus (`icon.ico`, `icon.png`, `32…256` PNGs)                            |
| `<app>-taskbar-icon-small.svg` | Simplified cut: thicker outlines, no blush, no inner ears, no face details | The 16 and 24 px ICO frames, the tray (`tray.png`)                                                           |
| `<app>-symbol.svg`             | The sticker alone, for the app's UI and docs                               | About pages, README                                                                                          |
| `<app>-symbol-mono.svg`        | Outlines only in `currentColor`, stroke about 9 on the 256 grid            | Monochrome places: notifications, print, embossing, the macOS menu bar (`tray-template.png`)                 |

## The tile

- **Tile:** 512 × 512, `rx="116"`, a very pale pink gradient, the same for every UwU app.
- **Sticker:** centred, at 70 % of the canvas, drop shadow `#3A2B45` at 25 % (`dy 10`, blur 10).
  Highlights stay inside the outline.
- **Corners:** one or two sparkles or a heart, arranged differently in every app (`PROPS`), so the
  icons stay apart at a glance. They are left out in the taskbar.

Never put the sticker on a saturated pink tile, which reads as a telecom app. Never use
another tile colour, a photo, a face or text on the tile.

The simplified small cut and the mono symbol don't exist for the new icons yet. Until then
the apps keep their own for the tray and the menu bar.

## Generating the platform files

In the Tauri app folder (it needs `@tauri-apps/cli`):

```sh
pnpm exec uwu-icons --brand ../../brand --name uwumirror --tray --mobile
```

| Source                   | Output                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------ |
| app icon                 | `StoreLogo.png`, `Square{30…310}x…Logo.png`, and with `--mobile` the `android/` and `ios/` sets        |
| app icon in Apple's grid | `icon.icns` (16 to 1024 px) and `macos/icon-1024.png` to look at                                       |
| taskbar icon             | `icon.ico`, `icon.png`, `32x32.png`, `64x64.png`, `128x128.png`, `128x128@2x.png`                      |
| small cut                | the ICO's 16 and 24 px frames, and with `--tray` `tray.png` (32 px)                                    |
| mono symbol              | with `--tray` `tray-template.png` (36 px), the macOS menu bar template; `<app>-tray-template.svg` wins |

A mono symbol drawn on a canvas that is not square (wider or taller) is centred in a square one for the
template, with room for the thicker outlines, so it needs no hand-drawn tray template.

A missing taskbar or small file falls back to the next bigger one, with a
warning. Why the Dock icon and the menu bar icon are made differently on a Mac,
and the rules for a Liquid Glass icon on macOS 26: [macos.md](macos.md). Commit the generated files. CI does not regenerate them.

## Web

- Favicon: `<link rel="icon" type="image/svg+xml" href="/<app>-app-icon.svg">`.
- Web manifest: the app icon with `sizes: "any"`, `theme_color: "#ff4d8d"` (`pink`)
  and `background_color: "#f8f4f6"` (`canvas`).
- Link previews (`og:image`) show Nyu on the tile gradient, 1200 × 630.
