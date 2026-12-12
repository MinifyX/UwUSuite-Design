//! Renders the gallery offscreen (WGPU on Linux, Metal on macOS), light and dark, writes the PNGs
//! to target/uwu-gpui-gallery-*.png for a look, and checks colours the tokens promise.

#[path = "../../examples/gallery/view.rs"]
mod view;

use std::sync::Arc;

use gpui::{AppContext as _, HeadlessAppContext, Rgba, px, size};
use uwu_gpui::{UwuTheme, tokens};

fn close(a: [u8; 4], b: Rgba) -> bool {
    let b = [b.r, b.g, b.b].map(|v| (v * 255.).round() as i16);
    (0..3).all(|i| (a[i] as i16 - b[i]).abs() <= 2)
}

#[cfg(not(windows))]
use gpui::platform::current_headless_renderer as headless_renderer;

#[cfg(not(windows))]
fn text_system() -> Arc<dyn gpui::PlatformTextSystem> {
    gpui::platform::current_platform(true).text_system()
}

// DirectWrite glyphs do not reach the wgpu atlas, so text is shaped and drawn with cosmic-text.
#[cfg(windows)]
fn text_system() -> Arc<dyn gpui::PlatformTextSystem> {
    Arc::new(gpui_wgpu::CosmicTextSystem::new_without_system_fonts(
        uwu_gpui::SANS,
    ))
}

#[cfg(windows)]
fn headless_renderer() -> gpui::Result<Option<Box<dyn gpui::PlatformHeadlessRenderer>>> {
    Ok(Some(Box::new(gpui_wgpu::WgpuHeadlessRenderer::new()?)))
}

fn render(dark: bool) -> Option<image::RgbaImage> {
    render_tab(dark, 0, None)
}

fn render_tab(
    dark: bool,
    tab: usize,
    nyu: Option<(std::path::PathBuf, uwu_gpui::NyuMode)>,
) -> Option<image::RgbaImage> {
    let mut cx = HeadlessAppContext::with_platform(
        text_system(),
        Arc::new(uwu_gpui::Assets),
        headless_renderer,
    );
    cx.update(|cx| {
        uwu_gpui::init(cx);
        UwuTheme::new(dark, false).apply(cx);
        if let Some((dir, mode)) = nyu.clone() {
            uwu_gpui::nyu::set_poses(uwu_gpui::NyuPoses::dir(dir), cx);
            uwu_gpui::nyu::set_mode(mode, cx);
        }
    });
    let window = cx
        .open_window(size(px(880.), px(720.)), |_, cx| {
            cx.new(|cx| {
                let mut g = view::Gallery::new(cx);
                g.tab = tab;
                g
            })
        })
        .unwrap();
    cx.run_until_parked();
    match cx.capture_screenshot(window.into()) {
        Ok(image) => Some(image),
        Err(err) => {
            // No GPU and no software Vulkan (mesa-vulkan-drivers): nothing to look at.
            eprintln!("screenshot skipped: {err:#}");
            None
        }
    }
}

#[test]
fn gallery_renders_with_the_tokens() {
    for (dark, palette) in [(false, tokens::LIGHT), (true, tokens::DARK)] {
        let Some(image) = render(dark) else { return };
        let out = std::path::Path::new(env!("CARGO_TARGET_TMPDIR")).join(format!(
            "uwu-gpui-gallery-{}.png",
            if dark { "dark" } else { "light" }
        ));
        image.save(&out).unwrap();
        eprintln!("wrote {}", out.display());

        // The page background is the canvas token.
        let corner = image.get_pixel(image.width() / 2, image.height() / 3).0;
        assert!(
            close(corner, palette.canvas),
            "canvas {corner:?} at {}",
            out.display()
        );
        // The primary button and the selected tab use the accent.
        let accent = image
            .pixels()
            .filter(|p| close(p.0, palette.accent_solid))
            .count();
        assert!(
            accent > 200,
            "only {accent} accent pixels in {}",
            out.display()
        );
        // Text is drawn: plenty of ink-coloured pixels.
        let ink = image.pixels().filter(|p| close(p.0, palette.ink)).count();
        assert!(ink > 500, "only {ink} ink pixels in {}", out.display());
    }
}

fn save(image: &image::RgbaImage, name: &str) -> std::path::PathBuf {
    let out =
        std::path::Path::new(env!("CARGO_TARGET_TMPDIR")).join(format!("uwu-gpui-{name}.png"));
    image.save(&out).unwrap();
    eprintln!("wrote {}", out.display());
    out
}

/// Public build: no poses registered, so every Nyu is a dashed outline in the border colour.
#[test]
fn nyu_without_poses_shows_outlines() {
    let Some(image) = render_tab(false, 2, None) else {
        return;
    };
    let out = save(&image, "nyu-outline");
    let border = image
        .pixels()
        .filter(|p| close(p.0, tokens::LIGHT.border))
        .count();
    assert!(
        border > 2000,
        "only {border} outline pixels in {}",
        out.display()
    );
}

/// Pure white pixels (Nyu's sticker edge) in a part of the image, given as fractions.
fn white_in(image: &image::RgbaImage, x: (f32, f32), y: (f32, f32)) -> usize {
    let (w, h) = (image.width() as f32, image.height() as f32);
    image
        .enumerate_pixels()
        .filter(|(px_, py, p)| {
            let (fx, fy) = (*px_ as f32 / w, *py as f32 / h);
            fx >= x.0 && fx < x.1 && fy >= y.0 && fy < y.1 && p.0[..3].iter().all(|v| *v >= 250)
        })
        .count()
}

/// With the private poses (UWU_NYU_DIR = the Nyu repo's assets/), on dark ground where only her
/// sticker edge is pure white: Normal shows the empty-tab Nyu and the waiting ones, Ruhig only
/// the empty tab (waits keep their text), Aus none.
#[test]
fn nyu_modes_with_poses() {
    use uwu_gpui::NyuMode::*;
    let Some(dir) = std::env::var_os("UWU_NYU_DIR").map(std::path::PathBuf::from) else {
        eprintln!("UWU_NYU_DIR not set: skipped");
        return;
    };
    let empty_tab = ((0.08, 0.32), (0.26, 0.52));
    let waits = ((0.40, 0.60), (0.26, 0.66));
    for (mode, name, empty_shown, waits_shown) in [
        (Normal, "normal", true, true),
        (Ruhig, "ruhig", true, false),
        (Aus, "aus", false, false),
    ] {
        for dark in [false, true] {
            let Some(image) = render_tab(dark, 2, Some((dir.clone(), mode))) else {
                return;
            };
            let out = save(
                &image,
                &format!("nyu-{name}-{}", if dark { "dark" } else { "light" }),
            );
            if !dark {
                continue;
            }
            for (part, (x, y), shown) in [
                ("empty tab", empty_tab, empty_shown),
                ("waits", waits, waits_shown),
            ] {
                let n = white_in(&image, x, y);
                assert_eq!(
                    n > 2000,
                    shown,
                    "{name}, {part}: {n} white px in {}",
                    out.display()
                );
            }
        }
    }
}
