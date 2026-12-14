use gpui::{AnyElement, App, Rgba, Window, div, prelude::*, px};

use crate::{UwuThemeExt, tokens::size};

/// The window's bottom bar: items at the start and at the end, caption size, muted.
#[derive(IntoElement, Default)]
pub struct StatusBar {
    start: Vec<AnyElement>,
    end: Vec<AnyElement>,
}

impl StatusBar {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn start(mut self, item: impl IntoElement) -> Self {
        self.start.push(item.into_any_element());
        self
    }

    pub fn end(mut self, item: impl IntoElement) -> Self {
        self.end.push(item.into_any_element());
        self
    }
}

impl RenderOnce for StatusBar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let c = cx.uwu().colors;
        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_between()
            .h(px(28.))
            .px(px(12.))
            .gap(px(16.))
            .border_t_1()
            .border_color(c.hairline)
            .bg(c.canvas)
            .text_size(px(size::TEXT_CAPTION))
            .text_color(c.muted)
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(16.))
                    .children(self.start),
            )
            .child(div().flex().items_center().gap(px(16.)).children(self.end))
    }
}

/// As `Status` in Status.tsx.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum StatusState {
    Online,
    Connecting,
    Error,
    Danger,
    Offline,
}

/// The 8 px dot of a status; put a word next to it, colour is never the only signal.
#[derive(IntoElement)]
pub struct StatusDot(pub StatusState);

impl RenderOnce for StatusDot {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let c = cx.uwu().colors;
        let color: Rgba = match self.0 {
            StatusState::Online => c.success,
            StatusState::Connecting => c.accent,
            StatusState::Error => c.warning,
            StatusState::Danger => c.danger,
            StatusState::Offline => c.offline,
        };
        div().size(px(8.)).flex_none().rounded_full().bg(color)
    }
}
