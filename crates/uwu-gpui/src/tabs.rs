use std::rc::Rc;

use gpui::{
    App, ElementId, FontWeight, MouseButton, Role, ScrollHandle, SharedString, Window, div,
    prelude::*, px,
};

use crate::{Icon, UwuThemeExt, tokens::size};

type IndexHandler = Box<dyn Fn(usize, &mut Window, &mut App)>;

/// One tab: its label and whether it has unsaved changes.
#[derive(Clone, Debug)]
pub struct TabItem {
    label: SharedString,
    dirty: bool,
    closable: bool,
}

impl TabItem {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            dirty: false,
            closable: true,
        }
    }

    /// Unsaved changes: a ● where the close button sits; hovering the tab shows the close button.
    pub fn dirty(mut self, dirty: bool) -> Self {
        self.dirty = dirty;
        self
    }

    /// Whether this tab gets a close button when the row has `on_close` (default yes).
    pub fn closable(mut self, closable: bool) -> Self {
        self.closable = closable;
        self
    }
}

impl<T: Into<SharedString>> From<T> for TabItem {
    fn from(label: T) -> Self {
        Self::new(label)
    }
}

/// A row of tabs with an underline on the picked one (the `line` look of Tabs.tsx). The owner
/// keeps the selection and the list; `on_select` gets the picked index, `on_close` (close button,
/// middle click) the closed one. With `on_close` every closable tab gets a close button: always
/// on the selected tab, on hover on the others, and in place of the ● of a dirty tab.
///
/// The row scrolls sideways when the tabs do not fit (the mouse wheel scrolls it too), so it
/// needs no scroll container of its own. To bring a tab into view, pass a [`ScrollHandle`] with
/// `track_scroll` and call `scroll_to_item(ix)` on it, for example when a tab is opened.
#[derive(IntoElement)]
pub struct Tabs {
    id: ElementId,
    tabs: Vec<TabItem>,
    selected: usize,
    on_select: Option<IndexHandler>,
    on_close: Option<IndexHandler>,
    scroll: Option<ScrollHandle>,
}

impl Tabs {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            tabs: Vec::new(),
            selected: 0,
            on_select: None,
            on_close: None,
            scroll: None,
        }
    }

    /// A tab: a label, or a [`TabItem`] for one with unsaved changes.
    pub fn tab(mut self, tab: impl Into<TabItem>) -> Self {
        self.tabs.push(tab.into());
        self
    }

    /// Several tabs at once.
    pub fn children_tabs(mut self, tabs: impl IntoIterator<Item = impl Into<TabItem>>) -> Self {
        self.tabs.extend(tabs.into_iter().map(Into::into));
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

    /// Makes the tabs closable. Asking about unsaved changes is the owner's job.
    pub fn on_close(mut self, f: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_close = Some(Box::new(f));
        self
    }

    /// The handle the owner keeps to scroll a tab into view; item `ix` is tab `ix`.
    pub fn track_scroll(mut self, handle: &ScrollHandle) -> Self {
        self.scroll = Some(handle.clone());
        self
    }
}

impl RenderOnce for Tabs {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.uwu();
        let c = theme.colors;
        let on_select = self.on_select.map(Rc::new);
        let on_close = self.on_close.map(Rc::new);
        div()
            .id(self.id.clone())
            .role(Role::TabList)
            .flex()
            .w_full()
            .overflow_x_scroll()
            .when_some(self.scroll.as_ref(), |d, h| d.track_scroll(h))
            .gap(px(4.))
            .border_b_1()
            .border_color(c.hairline)
            .children(self.tabs.into_iter().enumerate().map(|(ix, tab)| {
                let selected = ix == self.selected;
                let ring = theme.focus_ring();
                let group: SharedString = format!("{}-tab-{ix}", self.id).into();
                let name: SharedString = if tab.dirty {
                    format!("{}, ungespeichert", tab.label).into()
                } else {
                    tab.label.clone()
                };
                let close = on_close.clone().filter(|_| tab.closable);
                let mark = if selected { c.accent_ink } else { c.ink };

                // The close button, or the ● that stands in its place.
                let slot = close.clone().map(|f| {
                    let show_x = selected && !tab.dirty;
                    div()
                        .id(ElementId::NamedInteger(
                            format!("{}-close", self.id).into(),
                            ix as u64,
                        ))
                        .role(Role::Button)
                        .aria_label(SharedString::from(format!("{} schließen", tab.label)))
                        .focusable()
                        .tab_stop(true)
                        .relative()
                        .flex_none()
                        .size(px(24.))
                        .ml(px(4.))
                        .mr(px(-6.))
                        .rounded(px(size::RADIUS_SMALL))
                        .flex()
                        .items_center()
                        .justify_center()
                        .hover(|s| s.bg(c.hairline))
                        .focus_visible(|s| s.shadow(theme.focus_ring()))
                        .on_click(move |_, window, cx| {
                            cx.stop_propagation();
                            f(ix, window, cx)
                        })
                        .child(
                            div()
                                .when(!show_x, |d| d.opacity(0.))
                                .group_hover(group.clone(), |s| s.opacity(1.))
                                .child(Icon::Close.el(mark)),
                        )
                        .when(tab.dirty, |d| {
                            d.child(
                                div()
                                    .absolute()
                                    .size(px(8.))
                                    .rounded_full()
                                    .bg(mark)
                                    .group_hover(group.clone(), |s| s.opacity(0.)),
                            )
                        })
                });
                // Without close buttons a dirty tab still shows its ●.
                let dot = (slot.is_none() && tab.dirty).then(|| {
                    div()
                        .flex_none()
                        .ml(px(8.))
                        .size(px(8.))
                        .rounded_full()
                        .bg(mark)
                });

                div()
                    .id(ElementId::NamedInteger(
                        format!("{}-tab", self.id).into(),
                        ix as u64,
                    ))
                    .group(group.clone())
                    .role(Role::Tab)
                    .aria_selected(selected)
                    .aria_label(name)
                    .focusable()
                    .tab_stop(true)
                    .cursor_pointer()
                    .flex_none()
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
                    .when_some(close, |el, f| {
                        el.on_mouse_down(MouseButton::Middle, move |_, window, cx| {
                            cx.stop_propagation();
                            f(ix, window, cx)
                        })
                    })
                    .child(tab.label)
                    .children(dot)
                    .children(slot)
            }))
    }
}
