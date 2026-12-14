use std::time::Duration;

use gpui::{AnyView, App, Context, FontWeight, SharedString, Window, div, prelude::*, px};

use crate::{
    UwuThemeExt,
    tokens::{motion, size},
};

/// Ink-on-canvas label shown after `--uwu-delay-tooltip`. Attach it with `Tooltip::builder`.
pub struct Tooltip {
    text: SharedString,
}

impl Tooltip {
    /// For `.tooltip(...)` on any interactive element.
    pub fn builder(text: SharedString) -> impl Fn(&mut Window, &mut App) -> AnyView + 'static {
        move |_, cx| cx.new(|_| Tooltip { text: text.clone() }).into()
    }

    /// The delay the suite uses; set it with `.tooltip_show_delay(...)` on custom elements.
    pub const DELAY: Duration = Duration::from_millis(motion::DELAY_TOOLTIP);
}

impl Render for Tooltip {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let c = cx.uwu().colors;
        // GPUI places the tooltip next to the pointer; this wrapper only adds the gap.
        div().pl(px(8.)).pt(px(10.)).child(
            div()
                .max_w(px(360.))
                .rounded(px(size::RADIUS_SMALL))
                .bg(c.ink)
                .text_color(c.canvas)
                .px(px(10.))
                .py(px(4.))
                .text_size(px(size::TEXT_CAPTION))
                .font_weight(FontWeight::MEDIUM)
                .child(self.text.clone()),
        )
    }
}
