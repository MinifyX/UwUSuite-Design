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

fn render(dark: bool) -> Option<image::RgbaImage> {
    let mut cx = HeadlessAppContext::with_platform(
        gpui::platform::current_platform(true).text_system(),
        Arc::new(uwu_gpui::Assets),
        gpui::platform::current_headless_renderer,
    );
    cx.update(|cx| {
        uwu_gpui::init(cx);
        UwuTheme::new(dark, false).apply(cx);
    });
    let window = cx
        .open_window(size(px(880.), px(720.)), |_, cx| cx.new(view::Gallery::new))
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
