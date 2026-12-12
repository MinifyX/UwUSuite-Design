use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, prelude::*, px};

use crate::{UwuThemeExt, tokens::size};

type SelectHandler = Box<dyn Fn(usize, &mut Window, &mut App)>;

/// A row of tabs with an underline on the picked one (the `line` look of Tabs.tsx). The owner
/// keeps the selection; `on_select` gets the picked index.
#[derive(IntoElement)]
pub struct Tabs {
    id: ElementId,
    tabs: Vec<SharedString>,
    selected: usize,
    on_select: Option<SelectHandler>,
}

impl Tabs {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            tabs: Vec::new(),
            selected: 0,
            on_select: None,
        }
    }

    pub fn tab(mut self, label: impl Into<SharedString>) -> Self {
        self.tabs.push(label.into());
        self
    }

    pub fn selected(mut self, index: usize) -> Self {
        self.selected = index;
        self
    }

    pub fn on_select(mut self, f: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_select = Some(Box::new(f));
        self
    }
}

impl RenderOnce for Tabs {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.uwu();
        let c = theme.colors;
        let on_select = self.on_select.map(std::rc::Rc::new);
        div()
            .id(self.id.clone())
            .role(Role::TabList)
            .flex()
            .gap(px(4.))
            .border_b_1()
            .border_color(c.hairline)
            .children(self.tabs.into_iter().enumerate().map(|(ix, label)| {
                let selected = ix == self.selected;
                let ring = theme.focus_ring();
                div()
                    .id(ElementId::NamedInteger(
                        format!("{}-tab", self.id).into(),
                        ix as u64,
                    ))
                    .role(Role::Tab)
                    .aria_selected(selected)
                    .aria_label(label.clone())
                    .focusable()
                    .tab_stop(true)
                    .cursor_pointer()
                    .flex()
                    .items_center()
                    .h(px(36.))
                    .px(px(12.))
                    // The underline sits on the list's hairline.
                    .mb(px(-1.))
                    .rounded_t(px(size::RADIUS_SMALL))
                    .border_b_2()
                    .text_size(px(size::TEXT_META))
                    .font_weight(FontWeight::SEMIBOLD)
                    .when(selected, |el| {
                        el.border_color(c.accent_solid).text_color(c.accent_ink)
                    })
                    .when(!selected, |el| {
                        el.border_color(gpui::transparent_black())
                            .text_color(c.muted)
                            .hover(|s| s.bg(c.elevated).text_color(c.ink))
                    })
                    .focus_visible(move |s| s.shadow(ring))
                    .when_some(on_select.clone(), |el, f| {
                        el.on_click(move |_, window, cx| f(ix, window, cx))
                    })
                    .child(label)
            }))
    }
}
