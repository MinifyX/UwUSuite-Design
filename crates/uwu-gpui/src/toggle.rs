use gpui::{App, ElementId, Role, SharedString, Toggled, Window, div, prelude::*, px};

use crate::{Icon, UwuThemeExt, tokens::size};

type PickHandler = Box<dyn Fn(&mut Window, &mut App)>;
type ToggleHandler = Box<dyn Fn(bool, &mut Window, &mut App)>;

/// A checkbox with its label; the whole row is the hit target. `on_toggle` gets the new state.
#[derive(IntoElement)]
pub struct Checkbox {
    id: ElementId,
    checked: bool,
    label: Option<SharedString>,
    disabled: bool,
    on_toggle: Option<ToggleHandler>,
}

/// A radio button with its label. The owner keeps which one of a group is picked; `on_select`
/// fires when this one is picked.
#[derive(IntoElement)]
pub struct Radio {
    id: ElementId,
    checked: bool,
    label: Option<SharedString>,
    disabled: bool,
    on_select: Option<PickHandler>,
}

impl Checkbox {
    pub fn new(id: impl Into<ElementId>, checked: bool) -> Self {
        Self {
            id: id.into(),
            checked,
            label: None,
            disabled: false,
            on_toggle: None,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn on_toggle(mut self, f: impl Fn(bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_toggle = Some(Box::new(f));
        self
    }
}

impl Radio {
    pub fn new(id: impl Into<ElementId>, checked: bool) -> Self {
        Self {
            id: id.into(),
            checked,
            label: None,
            disabled: false,
            on_select: None,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn on_select(mut self, f: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_select = Some(Box::new(f));
        self
    }
}

/// The row both share: control, label, focus ring on the control, disabled look.
fn row(
    id: ElementId,
    role: Role,
    checked: bool,
    label: Option<SharedString>,
    disabled: bool,
    control: gpui::Div,
    cx: &App,
) -> gpui::Stateful<gpui::Div> {
    let theme = cx.uwu();
    let ring = theme.focus_ring();
    div()
        .id(id)
        .role(role)
        .aria_toggled(if checked {
            Toggled::True
        } else {
            Toggled::False
        })
        .when_some(label.clone(), |el, l| el.aria_label(l))
        .flex()
        .items_center()
        .gap(px(8.))
        .min_h(px(28.))
        .text_size(px(size::TEXT_BODY))
        .text_color(theme.colors.ink)
        .child(control)
        .when_some(label, |el, l| el.child(l))
        .when(disabled, |el| el.opacity(0.55))
        .when(!disabled, |el| {
            el.focusable()
                .tab_stop(true)
                .cursor_pointer()
                .focus_visible(move |s| s.shadow(ring).rounded(px(size::RADIUS_SMALL)))
        })
}

impl RenderOnce for Checkbox {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let c = cx.uwu().colors;
        let control = div()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(px(18.))
            .rounded(px(5.))
            .border_1()
            .when(self.checked, |el| {
                el.bg(c.accent_solid)
                    .border_color(c.accent_solid)
                    .text_color(c.on_accent)
                    .child(Icon::Done.el(c.on_accent).size(px(14.)))
            })
            .when(!self.checked, |el| el.bg(c.surface).border_color(c.control));
        let checked = self.checked;
        row(
            self.id,
            Role::CheckBox,
            checked,
            self.label,
            self.disabled,
            control,
            cx,
        )
        .when_some(self.on_toggle.filter(|_| !self.disabled), |el, f| {
            el.on_click(move |_, window, cx| f(!checked, window, cx))
        })
    }
}

impl RenderOnce for Radio {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let c = cx.uwu().colors;
        let control = div()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(px(18.))
            .rounded_full()
            .border_1()
            .bg(c.surface)
            .when(self.checked, |el| {
                el.border_color(c.accent_solid)
                    .child(div().size(px(10.)).rounded_full().bg(c.accent_solid))
            })
            .when(!self.checked, |el| el.border_color(c.control));
        row(
            self.id,
            Role::RadioButton,
            self.checked,
            self.label,
            self.disabled,
            control,
            cx,
        )
        .when_some(self.on_select.filter(|_| !self.disabled), |el, f| {
            el.on_click(move |_, window, cx| f(window, cx))
        })
    }
}
