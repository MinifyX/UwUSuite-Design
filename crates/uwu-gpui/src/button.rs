use gpui::{
    App, ClickEvent, ElementId, FontWeight, Role, SharedString, Window, div, prelude::*, px,
};

use crate::{Icon, Tooltip, UwuThemeExt, tokens::size};

/// As `ButtonVariant` in Button.tsx.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ButtonVariant {
    Primary,
    #[default]
    Secondary,
    Ghost,
    Danger,
}

/// sm 32 px, md 40 px, lg 48 px high.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ButtonSize {
    Small,
    #[default]
    Medium,
    Large,
}

type ClickHandler = Box<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// A pill button with an optional icon. An icon-only button needs a `tooltip`, which is also its
/// accessible name.
#[derive(IntoElement)]
pub struct Button {
    id: ElementId,
    label: Option<SharedString>,
    icon: Option<Icon>,
    variant: ButtonVariant,
    size: ButtonSize,
    disabled: bool,
    tooltip: Option<SharedString>,
    on_click: Option<ClickHandler>,
}

impl Button {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            label: None,
            icon: None,
            variant: ButtonVariant::default(),
            size: ButtonSize::default(),
            disabled: false,
            tooltip: None,
            on_click: None,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }

    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.variant = variant;
        self
    }

    pub fn primary(self) -> Self {
        self.variant(ButtonVariant::Primary)
    }

    pub fn ghost(self) -> Self {
        self.variant(ButtonVariant::Ghost)
    }

    pub fn danger(self) -> Self {
        self.variant(ButtonVariant::Danger)
    }

    pub fn size(mut self, size: ButtonSize) -> Self {
        self.size = size;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn tooltip(mut self, text: impl Into<SharedString>) -> Self {
        self.tooltip = Some(text.into());
        self
    }

    pub fn on_click(mut self, f: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_click = Some(Box::new(f));
        self
    }
}

impl RenderOnce for Button {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.uwu();
        let c = theme.colors;
        let ring = theme.focus_ring();
        let (height, pad_x, text) = match self.size {
            ButtonSize::Small => (32., 12., size::TEXT_META),
            ButtonSize::Medium => (40., 16., size::TEXT_BODY),
            ButtonSize::Large => (48., 24., size::TEXT_BODY + 1.),
        };
        let icon_only = self.label.is_none();
        let name = self
            .label
            .clone()
            .or(self.tooltip.clone())
            .unwrap_or_default();

        let el = div()
            .id(self.id)
            .role(Role::Button)
            .aria_label(name)
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .gap(px(if self.size == ButtonSize::Small {
                6.
            } else {
                8.
            }))
            .h(px(height))
            .when(icon_only, |el| el.w(px(height)))
            .when(!icon_only, |el| el.px(px(pad_x)))
            .rounded_full()
            .border_1()
            .border_color(gpui::transparent_black())
            .text_size(px(text))
            .font_weight(FontWeight::SEMIBOLD)
            .whitespace_nowrap();
        let fg = match self.variant {
            ButtonVariant::Primary => c.on_accent,
            ButtonVariant::Danger => c.danger_ink,
            _ => c.ink,
        };
        let el = match self.variant {
            ButtonVariant::Primary => el
                .bg(c.accent_solid)
                .text_color(c.on_accent)
                .hover(|s| s.bg(c.accent_solid_hover)),
            ButtonVariant::Secondary => el
                .bg(c.surface)
                .border_color(c.border)
                .text_color(c.ink)
                .hover(|s| s.bg(c.elevated).border_color(c.faint)),
            ButtonVariant::Ghost => el.text_color(c.ink).hover(|s| s.bg(c.accent_tint)),
            ButtonVariant::Danger => el
                .bg(c.surface)
                .border_color(c.border)
                .text_color(c.danger_ink)
                .hover(|s| s.bg(c.danger_tint)),
        };
        el.when_some(self.icon, |el, icon| el.child(icon.el(fg)))
            .when_some(self.label, |el, label| el.child(label))
            .when(self.disabled, |el| el.opacity(0.55))
            .when(!self.disabled, |el| {
                el.focusable()
                    .tab_stop(true)
                    .cursor_pointer()
                    .focus_visible(move |s| s.shadow(ring))
                    .when_some(self.on_click, |el, f| el.on_click(f))
            })
            .when_some(self.tooltip, |el, text| {
                el.tooltip(Tooltip::builder(text))
                    .tooltip_show_delay(Tooltip::DELAY)
            })
    }
}
