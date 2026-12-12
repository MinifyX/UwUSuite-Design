//! Every uwu-gpui component on one page: `cargo run -p uwu-gpui --example gallery`.

extern crate gpui_kit as gpui;

mod view;

use gpui::{AppContext as _, Bounds, WindowBounds, WindowOptions, px, size};

fn main() {
    gpui_kit::application()
        .with_assets(uwu_gpui::Assets)
        .run(|cx| {
            gpui_kit::init(cx);
            uwu_gpui::init(cx);
            let bounds = Bounds::centered(None, size(px(880.), px(720.)), cx);
            cx.open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(bounds)),
                    ..Default::default()
                },
                |window, cx| {
                    uwu_gpui::follow_system_appearance(window, cx);
                    cx.new(view::Gallery::new)
                },
            )
            .detach();
            cx.activate(true);
        });
}
