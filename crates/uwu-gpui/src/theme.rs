use std::rc::Rc;

use gpui::{App, BoxShadow, Global, Hsla, Window, WindowAppearance, point, px};
use gpui_kit::component::{Theme as KitTheme, ThemeMode, ThemeSet};

use crate::tokens::{self, Palette};

/// The UwUSuite theme as a gpui-component `ThemeSet` (light, dark, high-light, high-dark),
/// generated from tokens.css by scripts/tokens-export.mjs.
pub const KIT_THEME_SET: &str = include_str!("../assets/uwusuite-theme.json");

/// The active UwU theme: a global, read with `cx.uwu()`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct UwuTheme {
    pub dark: bool,
    pub high_contrast: bool,
    pub colors: Palette,
}

impl Global for UwuTheme {}

impl UwuTheme {
    pub fn new(dark: bool, high_contrast: bool) -> Self {
        let colors = match (dark, high_contrast) {
            (false, false) => tokens::LIGHT,
            (true, false) => tokens::DARK,
            (false, true) => tokens::HIGH_LIGHT,
            (true, true) => tokens::HIGH_DARK,
        };
        Self {
            dark,
            high_contrast,
            colors,
        }
    }

    pub fn light() -> Self {
        Self::new(false, false)
    }

    pub fn dark() -> Self {
        Self::new(true, false)
    }

    /// The focus ring: `--uwu-focus` (0 0 0 3px) as a GPUI shadow.
    pub fn focus_ring(&self) -> Vec<BoxShadow> {
        vec![BoxShadow {
            color: Hsla::from(self.colors.focus),
            offset: point(px(0.), px(0.)),
            blur_radius: px(0.),
            spread_radius: px(3.),
            inset: false,
        }]
    }

    /// Makes this the active theme, for the crate's components and for gpui-component's.
    pub fn apply(self, cx: &mut App) {
        cx.set_global(self);
        if cx.has_global::<KitTheme>() {
            let set: ThemeSet =
                serde_json::from_str(KIT_THEME_SET).expect("the bundled theme set is valid");
            let wanted = |mode_dark: bool| {
                set.themes
                    .iter()
                    .find(|t| {
                        t.mode.is_dark() == mode_dark
                            && t.name.contains("Kontrast") == self.high_contrast
                    })
                    .cloned()
                    .map(Rc::new)
            };
            let theme = KitTheme::global_mut(cx);
            if let Some(light) = wanted(false) {
                theme.light_theme = light;
            }
            if let Some(dark) = wanted(true) {
                theme.dark_theme = dark;
            }
            KitTheme::change(
                if self.dark {
                    ThemeMode::Dark
                } else {
                    ThemeMode::Light
                },
                None,
                cx,
            );
            let theme = KitTheme::global_mut(cx);
            theme.font_family = crate::SANS.into();
            theme.mono_font_family = crate::MONO.into();
            theme.font_size = px(tokens::size::TEXT_BODY);
            theme.radius = px(tokens::size::RADIUS_CONTROL);
        }
        cx.refresh_windows();
    }
}

pub trait UwuThemeExt {
    fn uwu(&self) -> &UwuTheme;
}

impl UwuThemeExt for App {
    fn uwu(&self) -> &UwuTheme {
        self.global::<UwuTheme>()
    }
}

/// Picks light or dark from the window's appearance now and whenever the system switches.
/// Keeps the high-contrast choice. Call while building the window's root view.
pub fn follow_system_appearance(window: &mut Window, cx: &mut App) {
    fn apply(window: &Window, cx: &mut App) {
        let dark = matches!(
            window.appearance(),
            WindowAppearance::Dark | WindowAppearance::VibrantDark
        );
        let high_contrast = cx.try_global::<UwuTheme>().is_some_and(|t| t.high_contrast);
        UwuTheme::new(dark, high_contrast).apply(cx);
    }
    apply(window, cx);
    window
        .observe_window_appearance(|window, cx| apply(window, cx))
        .detach();
}
