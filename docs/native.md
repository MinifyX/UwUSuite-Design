# Native apps: `crates/uwu-gpui` and `crates/uwu-slint`

Slint apps: see [Slint](#slint) at the end.

The suite's native apps draw their own UI with GPUI instead of a WebView. `uwu-gpui` gives them
the same design as the web package. It builds on **gpui-kit `=0.13.0`** (GPUI as gpui-pre 0.3.16
plus gpui-component); every native app pins the same version.

```toml
uwu-gpui = { git = "https://github.com/MinifyX/UwUSuite-Design", tag = "vX.Y.Z" }
gpui-kit = "=0.13.0"
```

```rust
gpui_kit::application().with_assets(uwu_gpui::Assets).run(|cx| {
    gpui_kit::init(cx);  // only if the app also uses gpui-component widgets
    uwu_gpui::init(cx);  // fonts, theme (also for gpui-component), text-field keys
    cx.open_window(Default::default(), |window, cx| {
        uwu_gpui::follow_system_appearance(window, cx);
        cx.new(|cx| MyView::new(cx))
    }).unwrap();
});
```

## What is in it

| Part                                                                                                          | Where                           | Source                                       |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------- |
| Colours of all four themes (`tokens::LIGHT`, `DARK`, `HIGH_LIGHT`, `HIGH_DARK`), sizes, text sizes, durations | `src/tokens.rs`                 | generated from `src/css/tokens.css`          |
| gpui-component `ThemeSet` (`KIT_THEME_SET`)                                                                   | `assets/uwusuite-theme.json`    | generated from `src/css/tokens.css`          |
| Icon vocabulary as `Icon` enum + SVGs (`Icon::Settings.el()`)                                                 | `src/icons.rs`, `assets/icons/` | generated from `src/icons/vocabulary.ts`     |
| UwU Sans, UwU Console (400/500/600/700 as static TTF)                                                         | `assets/fonts/`                 | `scripts/gpui-fonts.py` from `fonts/*.woff2` |
| `Button`, `TextInput`, `Checkbox`, `Radio`, `Tooltip`, `Tabs`, `StatusBar`, `StatusDot`                       | `src/*.rs`                      | look of the React components                 |
| Nyu: `Nyu`, `NyuEmpty`, `NyuBusy`, `NyuCheer`, modes `Normal`/`Ruhig`/`Aus` (see below)                       | `src/nyu.rs`                    | `src/nyu/Nyu.tsx`, docs/nyu.md               |

`pnpm build` writes the generated files; they are committed because apps take the crate as a git
dependency. CI fails when they no longer match (`git diff --exit-code crates/uwu-gpui`, and a
vitest drift test). After a font change run `python3 scripts/gpui-fonts.py` (fonttools + brotli).

The active theme is the `UwuTheme` global (`cx.uwu().colors.accent_solid`). `UwuTheme::new(dark,
high_contrast).apply(cx)` switches both this crate and gpui-component.

## Nyu

The painted poses (public `MinifyX/Nyu`, all rights reserved) never go into this crate (docs/nyu.md). The app registers them
once; registering reads nothing, `uwu.json` is read when the first Nyu is drawn and each picture is
loaded and decoded in the background the first time it is on screen, so start-up stays as it is.

```rust
use uwu_gpui::{nyu, NyuPose, NyuPoses};
// A folder the build fills with the Nyu repo's assets/ (missing folder: no Nyu at all) …
nyu::set_poses(NyuPoses::dir(exe_dir.join("nyu")).app(NyuPose::Notiz), cx);
// … or bytes a crate embeds: fn file(name: &str) -> Option<&'static [u8]>
nyu::set_poses(NyuPoses::embedded(nyu_assets::file).app(NyuPose::Notiz), cx);
nyu::set_mode(saved_mode, cx); // NyuMode::Normal | Ruhig | Aus, stored by the app
```

| Appearance                        | Part                                                       | Ruhig            |
| --------------------------------- | ---------------------------------------------------------- | ---------------- |
| Empty tab, folder, no results     | `NyuEmpty::new(NyuScene::EmptyTab, "Noch keine Notiz …")`  | shown, still     |
| Saved, new mail                   | `NyuCheer::new(("saved", n))`, hop, gone after 1.6 s       | hidden           |
| Long search                       | `NyuBusy::search(id, "Suche …")`, after 800 ms             | only the text    |
| Waiting (connecting, starting up) | `NyuBusy::new(id, "Verbinde …")`, after 800 ms             | only the text    |
| Any other scene or pose           | `Nyu::scene(NyuScene::Offline)`, `Nyu::pose(..).size(96.)` | calm scenes only |

`Ruhig` shows only quiet moments (empty places, greetings, light errors), without motion; `Aus`
shows no Nyu and keeps the text. Nyu takes no clicks and never blocks the UI. Motion also stops
under GPUI's reduce-motion. `LoadError` (a real error) has no Nyu. Native adds the scenes
`EmptyTab` (`schlaeft`) and `Saved` (`jubelt`) to the web catalogue. Without registration every Nyu
is a dashed outline with the pose name.

## Look at it

```sh
cargo run -p uwu-gpui --example gallery
cargo test -p uwu-gpui     # renders the gallery offscreen, light + dark, into target/tmp/*.png
# with the poses: UWU_NYU_DIR=<Nyu repo>/assets for the gallery and the Nyu mode test
```

The screenshot test needs a Vulkan driver; without a GPU, Mesa's lavapipe (`mesa-vulkan-drivers`)
is enough. On Windows the test draws with wgpu (DX12) and cosmic-text. Linux build dependencies: `libxkbcommon-dev libxkbcommon-x11-dev libwayland-dev
libx11-xcb-dev libxcb1-dev libfontconfig-dev libfreetype-dev libvulkan-dev`.

## Slint

`crates/uwu-slint` is a Slint library, not Rust code: `pnpm build` writes `ui/tokens.slint`,
`ui/icons.slint` and `ui/icons/*.svg` from tokens.css, src/lib/type.ts and the icon vocabulary
(scripts/slint-export.mjs; committed, CI checks they match). Take it as a build dependency and hand
it to the Slint compiler:

```toml
[build-dependencies]
uwu-slint = { git = "https://github.com/MinifyX/UwUSuite-Design", tag = "vX.Y.Z" }
```

```rust
let config = slint_build::CompilerConfiguration::new()
    .with_library_paths([("uwusuite".into(), uwu_slint::LIBRARY.into())].into());
slint_build::compile_with_config("ui/main.slint", config)?;
```

```slint
import { Tokens, Ease, Type, Icons } from "@uwusuite";
```

- `Tokens.theme`: 0 light, 1 dark, 2 high contrast light, 3 high contrast dark; the app sets it
  from the system. Every colour, space, radius, duration and line height of tokens.css, named
  without `--uwu-` (`Tokens.accent-solid`, `Tokens.space-4`, `Tokens.duration-fast`), plus
  `focus` and `focus-width` for the ring.
- `Ease.out`, `Ease.pop`, `Ease.spring`: apart from `Tokens` because Slint cannot hand easings to
  Rust.
- `Type`: the text sizes (`Type.body`, `Type.title`, …) and roles (`Type.role-headline`) in the
  platform's points times the optical factor; set `Type.scale` to the system's text size.
- `Icons`: the vocabulary in kebab-case (`Icons.open-external`), monochrome, coloured with
  `colorize`. Stroke 1.8 as `<Icon size="sm|md|lg">`.

Not in it: accent colours other than pink, shadows (Slint draws one `drop-shadow`; tokens.css
has layered ones) and the fonts (the app bundles UwU Sans itself).
