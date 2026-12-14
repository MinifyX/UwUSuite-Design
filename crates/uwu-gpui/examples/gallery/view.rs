// The gallery view, shared by `cargo run --example gallery` and the screenshot test.

use gpui::{App, Context, Entity, FontWeight, Rgba, SharedString, Window, div, prelude::*, px};
use uwu_gpui::{
    Button, ButtonSize, Checkbox, Icon, MONO, Nyu, NyuBusy, NyuCheer, NyuEmpty, NyuMode, NyuPose,
    NyuScene, Radio, StatusBar, StatusDot, StatusState, TabItem, Tabs, TextInput, UwuTheme,
    UwuThemeExt, nyu, tokens::size,
};

pub struct Gallery {
    pub tab: usize,
    docs: Vec<(&'static str, bool)>,
    doc: usize,
    saves: usize,
    wrap: bool,
    autosave: bool,
    encoding: usize,
    name: Entity<TextInput>,
    search: Entity<TextInput>,
}

impl Gallery {
    pub fn new(cx: &mut Context<Self>) -> Self {
        let name = cx.new(|cx| {
            let mut input = TextInput::new("Dateiname", cx);
            input.set_text("Notizen.md", cx);
            input
        });
        let search = cx.new(|cx| TextInput::new("Suchen", cx).placeholder("In allen Tabs suchen…"));
        Self {
            tab: 0,
            docs: vec![
                ("Notizen.md", true),
                ("Einkauf.txt", false),
                ("Ideen.md", true),
                ("Termine.txt", false),
                ("Rezepte.md", false),
                ("Urlaub 2027.md", true),
                ("Stream-Plan.md", false),
                ("Passwörter-Hinweise.txt", false),
                ("Bugs.md", true),
                ("Geschenke.txt", false),
                ("Changelog.md", false),
            ],
            doc: 0,
            saves: 0,
            wrap: true,
            autosave: false,
            encoding: 0,
            name,
            search,
        }
    }
}

fn section(title: &'static str, cx: &App) -> gpui::Div {
    let c = cx.uwu().colors;
    div().flex().flex_col().gap(px(12.)).child(
        div()
            .text_size(px(size::TEXT_CAPTION))
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(c.muted)
            .child(title),
    )
}

fn swatch(name: &'static str, color: Rgba, cx: &App) -> impl IntoElement {
    let c = cx.uwu().colors;
    div()
        .flex()
        .items_center()
        .gap(px(6.))
        .child(
            div()
                .size(px(16.))
                .rounded_full()
                .border_1()
                .border_color(c.hairline)
                .bg(color),
        )
        .child(div().text_size(px(size::TEXT_CAPTION)).child(name))
}

impl Render for Gallery {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let theme = *cx.uwu();
        let c = theme.colors;
        let this = cx.entity();
        let toggle_theme = {
            move |_: &gpui::ClickEvent, _: &mut Window, cx: &mut App| {
                let t = *cx.uwu();
                UwuTheme::new(!t.dark, t.high_contrast).apply(cx);
            }
        };

        let buttons = section("Knöpfe", cx)
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_center()
                    .gap(px(8.))
                    .child(
                        Button::new("save")
                            .primary()
                            .icon(Icon::Done)
                            .label("Speichern"),
                    )
                    .child(Button::new("open").icon(Icon::Folder).label("Öffnen"))
                    .child(Button::new("more").ghost().label("Mehr"))
                    .child(
                        Button::new("delete")
                            .danger()
                            .icon(Icon::Delete)
                            .label("Löschen"),
                    )
                    .child(Button::new("off").label("Gesperrt").disabled(true))
                    .child(
                        Button::new("settings")
                            .icon(Icon::Settings)
                            .tooltip("Einstellungen"),
                    )
                    .child(
                        Button::new("theme")
                            .ghost()
                            .icon(if theme.dark {
                                Icon::LightTheme
                            } else {
                                Icon::DarkTheme
                            })
                            .tooltip("Hell/Dunkel")
                            .on_click(toggle_theme),
                    ),
            )
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(8.))
                    .child(Button::new("s").size(ButtonSize::Small).label("Klein"))
                    .child(Button::new("m").label("Mittel"))
                    .child(
                        Button::new("l")
                            .primary()
                            .size(ButtonSize::Large)
                            .label("Groß"),
                    ),
            );

        let docs = section("Tabs", cx).child(
            Tabs::new("docs")
                .children_tabs(
                    self.docs
                        .iter()
                        .map(|(name, dirty)| TabItem::new(*name).dirty(*dirty)),
                )
                .selected(self.doc)
                .on_select({
                    let this = this.clone();
                    move |ix, _, cx| {
                        this.update(cx, |g, cx| {
                            g.doc = ix;
                            cx.notify()
                        })
                    }
                })
                .on_close({
                    let this = this.clone();
                    move |ix, _, cx| {
                        this.update(cx, |g, cx| {
                            g.docs.remove(ix);
                            g.doc = g.doc.min(g.docs.len().saturating_sub(1));
                            cx.notify()
                        })
                    }
                }),
        );

        let fields = section("Eingabe", cx)
            .child(div().w(px(320.)).child(self.name.clone()))
            .child(div().w(px(320.)).child(self.search.clone()));

        let choices = section("Auswahl", cx).child(
            div()
                .flex()
                .gap(px(32.))
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .gap(px(4.))
                        .child(
                            Checkbox::new("wrap", self.wrap)
                                .label("Zeilen umbrechen")
                                .on_toggle({
                                    let this = this.clone();
                                    move |v, _, cx| {
                                        this.update(cx, |g, cx| {
                                            g.wrap = v;
                                            cx.notify()
                                        })
                                    }
                                }),
                        )
                        .child(
                            Checkbox::new("autosave", self.autosave)
                                .label("Automatisch speichern")
                                .on_toggle({
                                    let this = this.clone();
                                    move |v, _, cx| {
                                        this.update(cx, |g, cx| {
                                            g.autosave = v;
                                            cx.notify()
                                        })
                                    }
                                }),
                        )
                        .child(
                            Checkbox::new("locked", true)
                                .label("Schreibgeschützt")
                                .disabled(true),
                        ),
                )
                .child(
                    div().flex().flex_col().gap(px(4.)).children(
                        ["UTF-8", "UTF-16", "Windows-1252"]
                            .into_iter()
                            .enumerate()
                            .map(|(ix, label)| {
                                let this = this.clone();
                                Radio::new(("enc", ix), self.encoding == ix)
                                    .label(label)
                                    .on_select(move |_, cx| {
                                        this.update(cx, |g, cx| {
                                            g.encoding = ix;
                                            cx.notify()
                                        })
                                    })
                            }),
                    ),
                ),
        );

        let type_ = section("Schrift", cx)
            .child(
                div()
                    .text_size(px(size::TEXT_TITLE))
                    .font_weight(FontWeight::BOLD)
                    .child("UwU Sans: Nyu schreibt Notizen :3"),
            )
            .child(
                div()
                    .text_size(px(size::TEXT_BODY))
                    .child("Regular · Ä Ö Ü ß € 0123456789"),
            )
            .child(
                div()
                    .text_size(px(size::TEXT_BODY))
                    .font_weight(FontWeight::SEMIBOLD)
                    .child("SemiBold · Ä Ö Ü ß € 0123456789"),
            )
            .child(
                div()
                    .font_family(MONO)
                    .text_size(px(size::TEXT_BODY))
                    .child("UwU Console: fn main() { println!(\"0O 1lI\"); }"),
            );

        let colors = section("Farben", cx).child(
            div()
                .flex()
                .flex_wrap()
                .gap(px(12.))
                .child(swatch("accent", c.accent_solid, cx))
                .child(swatch("pink", c.pink_solid, cx))
                .child(swatch("ink", c.ink, cx))
                .child(swatch("muted", c.muted, cx))
                .child(swatch("success", c.success, cx))
                .child(swatch("warning", c.warning, cx))
                .child(swatch("danger", c.danger, cx)),
        );

        let icons = section("Icons", cx).child(
            div()
                .flex()
                .flex_wrap()
                .gap(px(10.))
                .text_color(c.ink)
                .children(Icon::ALL.iter().map(|icon| icon.el(c.ink))),
        );

        let tabs_labels = ["Komponenten", "Icons", "Nyu"];
        let body: gpui::AnyElement = if self.tab == 0 {
            div()
                .flex()
                .flex_col()
                .gap(px(28.))
                .child(buttons)
                .child(docs)
                .child(fields)
                .child(choices)
                .child(type_)
                .child(colors)
                .into_any_element()
        } else if self.tab == 1 {
            icons.into_any_element()
        } else {
            self.nyu_page(cx).into_any_element()
        };

        div()
            .size_full()
            .flex()
            .flex_col()
            .bg(c.canvas)
            .text_color(c.ink)
            .font_family(uwu_gpui::SANS)
            .text_size(px(size::TEXT_BODY))
            .child(
                div().px(px(24.)).pt(px(16.)).child(
                    Tabs::new("tabs")
                        .tab(tabs_labels[0])
                        .tab(tabs_labels[1])
                        .tab(tabs_labels[2])
                        .selected(self.tab)
                        .on_select({
                            let this = this.clone();
                            move |ix, _, cx| {
                                this.update(cx, |g, cx| {
                                    g.tab = ix;
                                    cx.notify()
                                })
                            }
                        }),
                ),
            )
            .child(
                div()
                    .id("body")
                    .flex_1()
                    .overflow_y_scroll()
                    .p(px(24.))
                    .child(body),
            )
            .child(
                StatusBar::new()
                    .start(
                        div()
                            .flex()
                            .items_center()
                            .gap(px(6.))
                            .child(StatusDot(StatusState::Online))
                            .child("Gespeichert"),
                    )
                    .start(SharedString::from(if self.wrap {
                        "Umbruch an"
                    } else {
                        "Umbruch aus"
                    }))
                    .end(["UTF-8", "UTF-16", "Windows-1252"][self.encoding])
                    .end("Zeile 1, Spalte 1"),
            )
    }
}

impl Gallery {
    fn nyu_page(&self, cx: &mut Context<Self>) -> gpui::Div {
        let c = cx.uwu().colors;
        let this = cx.entity();
        let current = nyu::mode(cx);

        let modes = section("Nyu-Modus", cx).child(div().flex().gap(px(16.)).children(
            NyuMode::ALL.into_iter().enumerate().map(|(ix, mode)| {
                Radio::new(("nyu-mode", ix), current == mode)
                    .label(mode.label())
                    .on_select(move |_, cx| nyu::set_mode(mode, cx))
            }),
        ));

        let saves = self.saves;
        let moments = section("Auftritte", cx).child(
            div()
                .flex()
                .flex_wrap()
                .items_start()
                .gap(px(32.))
                .child(
                    div().w(px(300.)).child(
                        NyuEmpty::new(NyuScene::EmptyTab, "Noch keine Notiz offen")
                            .text("Leg eine neue Notiz an oder öffne eine aus der Seitenleiste."),
                    ),
                )
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .gap(px(24.))
                        .child(NyuBusy::new("busy-wait", "Verbinde …").delay(Default::default()))
                        .child(
                            NyuBusy::search("busy-search", "Suche in 2.431 Notizen …")
                                .size(96.)
                                .delay(Default::default()),
                        ),
                )
                .child(
                    div()
                        .relative()
                        .w(px(180.))
                        .h(px(150.))
                        .flex()
                        .items_end()
                        .child(
                            Button::new("nyu-save")
                                .primary()
                                .icon(Icon::Done)
                                .label("Speichern")
                                .on_click({
                                    let this = this.clone();
                                    move |_, _, cx| {
                                        this.update(cx, |g, cx| {
                                            g.saves += 1;
                                            cx.notify()
                                        })
                                    }
                                }),
                        )
                        .when(saves > 0, |d| {
                            d.child(
                                div()
                                    .absolute()
                                    .top(px(0.))
                                    .left(px(24.))
                                    .child(NyuCheer::new(("nyu-saved", saves))),
                            )
                        }),
                ),
        );

        let poses = section("Posen", cx).child(div().flex().flex_wrap().gap(px(16.)).children(
            NyuPose::ALL.iter().map(|pose| {
                div()
                    .flex()
                    .flex_col()
                    .items_center()
                    .gap(px(4.))
                    .child(Nyu::pose(*pose).size(88.))
                    .child(
                        div()
                            .text_size(px(size::TEXT_CAPTION))
                            .text_color(c.muted)
                            .child(pose.name()),
                    )
            }),
        ));

        div()
            .flex()
            .flex_col()
            .gap(px(28.))
            .child(modes)
            .child(moments)
            .child(poses)
    }
}
