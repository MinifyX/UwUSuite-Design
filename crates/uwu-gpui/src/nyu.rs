//! Nyu, the chibi catgirl (docs/nyu.md), for native apps: the same poses, scenes and rules as
//! `<Nyu>`, `<NyuScene>` and `<NyuBusy>` in the web package.
//!
//! The painted poses are private (`MinifyX/Nyu`) and never come into this public crate. The app
//! registers them once at start, either from a folder its private build fills with the Nyu
//! repo's `assets/` (like `loadNyuPoses`) or from bytes a private crate embeds:
//!
//! ```ignore
//! uwu_gpui::nyu::set_poses(NyuPoses::dir(exe_dir.join("nyu")).app(NyuPose::Notiz), cx);
//! // or: NyuPoses::embedded(nyu_assets::file)  with  fn file(name: &str) -> Option<&'static [u8]>
//! ```
//!
//! Registering reads nothing. `uwu.json` is read when the first Nyu is drawn, and each picture
//! is loaded and decoded in the background the first time its pose is on screen, so Nyu costs
//! nothing at start.

use std::{collections::HashMap, path::PathBuf, sync::Arc, time::Duration};

use gpui::{
    AnimationExt as _, AnyElement, App, ElementId, FontWeight, Global, Image, ImageFormat,
    ImageSource, Role, SharedString, StyledImage as _, Window, div, img, prelude::*, px,
};

use crate::{UwuThemeExt, tokens::size};

macro_rules! poses {
    ($($variant:ident = $name:literal),* $(,)?) => {
        /// Every pose of the suite: thirteen moods and the props of the apps (no event poses).
        #[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
        pub enum NyuPose { $($variant),* }

        impl NyuPose {
            pub const ALL: &[NyuPose] = &[$(NyuPose::$variant),*];

            /// The file name in the Nyu repo's `assets/`, as in `NYU_POSES`.
            pub fn name(self) -> &'static str {
                match self { $(NyuPose::$variant => $name),* }
            }

            pub fn from_name(name: &str) -> Option<Self> {
                match name { $($name => Some(NyuPose::$variant),)* _ => None }
            }
        }
    };
}

poses! {
    Froh = "froh", Jubelt = "jubelt", Glitzer = "glitzer", Zwinkert = "zwinkert",
    Winkt = "winkt", Zeigt = "zeigt", Guckt = "guckt", Lupe = "lupe", Wartet = "wartet",
    Muede = "muede", Schlaeft = "schlaeft", Traurig = "traurig", Erschrocken = "erschrocken",
    Box = "box", Brief = "brief", Spiegel = "spiegel", Notiz = "notiz", Schloss = "schloss",
    Terminal = "terminal", Monitor = "monitor", Ausweis = "ausweis", Lampe = "lampe",
    Ordner = "ordner", Herz = "herz", Laser = "laser", Briefkasten = "briefkasten",
    Tresor = "tresor",
}

/// What a scene shows: a pose, the app's prop pose, or no Nyu at all (a real error).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ScenePose {
    Pose(NyuPose),
    App,
    None,
}

macro_rules! scenes {
    ($($variant:ident = $pose:expr, $calm:literal);* $(;)?) => {
        /// The scenes of `NYU_SCENES`, by name. `calm` scenes still show in [`NyuMode::Ruhig`].
        #[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
        pub enum NyuScene { $($variant),* }

        impl NyuScene {
            pub const ALL: &[NyuScene] = &[$(NyuScene::$variant),*];

            pub fn pose_rule(self) -> ScenePose {
                use NyuPose::*;
                #[allow(unused_imports)]
                use ScenePose::{App, None, Pose};
                match self { $(NyuScene::$variant => $pose),* }
            }

            /// A quiet moment (an empty place, a greeting, a light error): shown in `Ruhig` too.
            /// Celebrations, waits and surprises are lively and only shown in `Normal`.
            pub fn calm(self) -> bool {
                match self { $(NyuScene::$variant => $calm),* }
            }
        }
    };
}

scenes! {
    Welcome = App, true;
    About = App, true;
    Goodbye = Pose(Winkt), true;
    Done = Pose(Jubelt), false;
    Saved = Pose(Jubelt), false;
    Happy = Pose(Froh), false;
    Sparkle = Pose(Glitzer), false;
    Uwu = Pose(Zwinkert), false;
    Pick = Pose(Zeigt), true;
    Files = Pose(Zeigt), true;
    Addons = Pose(Zeigt), true;
    Puzzled = Pose(Guckt), true;
    NoPreview = Pose(Guckt), true;
    Search = Pose(Lupe), false;
    NoResults = Pose(Lupe), true;
    Connecting = Pose(Wartet), false;
    Waiting = Pose(Wartet), false;
    Startup = Pose(Wartet), false;
    Sleepy = Pose(Muede), true;
    EmptyFolder = Pose(Muede), true;
    Empty = Pose(Schlaeft), true;
    EmptyTab = Pose(Schlaeft), true;
    Inbox = Pose(Schlaeft), true;
    Sad = Pose(Traurig), true;
    Offline = Pose(Traurig), true;
    Conflict = Pose(Erschrocken), false;
    Keys = App, true;
    Vault = App, true;
    Pair = App, true;
    Invite = App, true;
    Family = App, true;
    Letter = App, true;
    NoAccount = App, true;
    Design = Pose(Glitzer), true;
    Assist = Pose(Zeigt), true;
    LoadError = None, true;
}

/// How much Nyu the person wants; apps put it in their settings and store it themselves.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum NyuMode {
    /// Every appearance, with motion.
    #[default]
    Normal,
    /// Only quiet moments (empty places, greetings, light errors), still and never in the way:
    /// no celebrations, no waiting Nyu, no motion.
    Ruhig,
    /// No Nyu at all; the text next to her stays.
    Aus,
}

impl NyuMode {
    pub const ALL: [NyuMode; 3] = [NyuMode::Normal, NyuMode::Ruhig, NyuMode::Aus];

    pub fn label(self) -> &'static str {
        match self {
            NyuMode::Normal => "Normal",
            NyuMode::Ruhig => "Ruhig",
            NyuMode::Aus => "Aus",
        }
    }
}

/// What a pose without a picture shows.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum NyuMissing {
    /// A labelled dashed outline, so a missing registration is easy to spot.
    Outline,
    /// Nothing (a build without the private poses).
    Hidden,
}

/// Reads one file of the Nyu repo's `assets/` (`uwu.json`, `froh.webp`, `froh@2x.webp` …).
pub type NyuFiles = fn(&str) -> Option<&'static [u8]>;

#[derive(Clone)]
enum Source {
    None,
    Dir(PathBuf),
    Embedded(NyuFiles),
}

/// Where the poses come from, and the app's prop pose. Pass to [`set_poses`].
#[derive(Clone)]
pub struct NyuPoses {
    source: Source,
    app: NyuPose,
    missing: NyuMissing,
}

impl NyuPoses {
    /// From a folder holding the Nyu repo's `assets/` with its `uwu.json`. A missing or empty
    /// folder shows no Nyu at all (no outlines), as `loadNyuPoses` does.
    pub fn dir(path: impl Into<PathBuf>) -> Self {
        Self {
            source: Source::Dir(path.into()),
            app: NyuPose::Box,
            missing: NyuMissing::Hidden,
        }
    }

    /// From bytes a private crate embeds (e.g. with `include_bytes!`).
    pub fn embedded(files: NyuFiles) -> Self {
        Self {
            source: Source::Embedded(files),
            app: NyuPose::Box,
            missing: NyuMissing::Outline,
        }
    }

    /// This app's prop pose, for the scenes marked `App` (welcome, about …).
    pub fn app(mut self, pose: NyuPose) -> Self {
        self.app = pose;
        self
    }

    pub fn missing(mut self, missing: NyuMissing) -> Self {
        self.missing = missing;
        self
    }
}

/// Size of the 1x picture in px, from `uwu.json`.
#[derive(Clone, Copy, Debug, PartialEq)]
struct PoseSize {
    width: f32,
    height: f32,
}

struct NyuState {
    poses: NyuPoses,
    mode: NyuMode,
    /// Filled on the first draw, not at registration.
    sizes: Option<HashMap<NyuPose, PoseSize>>,
    images: HashMap<(NyuPose, bool), Arc<Image>>,
}

impl Global for NyuState {}

impl Default for NyuState {
    fn default() -> Self {
        Self {
            poses: NyuPoses {
                source: Source::None,
                app: NyuPose::Box,
                missing: NyuMissing::Outline,
            },
            mode: NyuMode::Normal,
            sizes: None,
            images: HashMap::new(),
        }
    }
}

/// Registers the poses. Cheap: nothing is read until a Nyu is drawn. Later calls replace them.
pub fn set_poses(poses: NyuPoses, cx: &mut App) {
    let mode = mode(cx);
    cx.set_global(NyuState {
        poses,
        mode,
        ..Default::default()
    });
    cx.refresh_windows();
}

/// Sets how much Nyu the person wants and redraws every window.
pub fn set_mode(mode: NyuMode, cx: &mut App) {
    cx.default_global::<NyuState>().mode = mode;
    cx.refresh_windows();
}

pub fn mode(cx: &App) -> NyuMode {
    cx.try_global::<NyuState>()
        .map_or(NyuMode::Normal, |s| s.mode)
}

/// The pose a scene shows in this app, or `None`.
pub fn scene_pose(scene: NyuScene, cx: &App) -> Option<NyuPose> {
    match scene.pose_rule() {
        ScenePose::Pose(p) => Some(p),
        ScenePose::App => Some(
            cx.try_global::<NyuState>()
                .map_or(NyuPose::Box, |s| s.poses.app),
        ),
        ScenePose::None => None,
    }
}

fn parse_sizes(json: &[u8]) -> HashMap<NyuPose, PoseSize> {
    let Ok(serde_json::Value::Object(map)) = serde_json::from_slice(json) else {
        return HashMap::new();
    };
    map.iter()
        .filter_map(|(name, v)| {
            let pose = NyuPose::from_name(name)?;
            let width = v.get("width")?.as_f64()? as f32;
            let height = v.get("height")?.as_f64()? as f32;
            (width > 0. && height > 0.).then_some((pose, PoseSize { width, height }))
        })
        .collect()
}

impl NyuState {
    fn sizes(&mut self) -> &HashMap<NyuPose, PoseSize> {
        self.sizes.get_or_insert_with(|| match &self.poses.source {
            Source::None => HashMap::new(),
            Source::Dir(dir) => std::fs::read(dir.join("uwu.json"))
                .map(|b| parse_sizes(&b))
                .unwrap_or_default(),
            Source::Embedded(files) => files("uwu.json").map(parse_sizes).unwrap_or_default(),
        })
    }

    /// The picture for a pose, or `None` if the app has none. Only builds a handle: loading and
    /// decoding happen in GPUI's asset system, in the background, once per picture.
    fn image(&mut self, pose: NyuPose, double: bool) -> Option<(ImageSource, PoseSize)> {
        let size = *self.sizes().get(&pose)?;
        let file = format!("{}{}.webp", pose.name(), if double { "@2x" } else { "" });
        let source = match &self.poses.source {
            Source::None => return None,
            Source::Dir(dir) => ImageSource::from(dir.join(file)),
            Source::Embedded(files) => {
                let files = *files;
                let image = self.images.entry((pose, double)).or_insert_with(|| {
                    let bytes = files(&file).unwrap_or_default();
                    Arc::new(Image::from_bytes(ImageFormat::Webp, bytes.to_vec()))
                });
                if image.bytes().is_empty() {
                    return None;
                }
                ImageSource::Image(image.clone())
            }
        };
        Some((source, size))
    }
}

/// Motion for one Nyu. Both stop under GPUI's reduce-motion and in `Ruhig`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum NyuMotion {
    #[default]
    None,
    /// Floats gently: only while waiting.
    Bob,
    /// Jumps once: only for a real event (saved, new mail).
    Hop,
}

/// Nyu in one pose with her white sticker edge, the same on light and dark ground.
///
/// `Nyu::pose(NyuPose::Froh).size(96.)` or `Nyu::scene(NyuScene::Empty)`. She is drawn only when
/// the mode allows it, takes no clicks and never blocks the UI.
#[derive(IntoElement)]
pub struct Nyu {
    id: ElementId,
    what: What,
    size: f32,
    motion: NyuMotion,
    calm: bool,
    alt: Option<SharedString>,
}

#[derive(Clone, Copy)]
enum What {
    Pose(NyuPose),
    Scene(NyuScene),
}

impl Nyu {
    /// One pose. Counts as a quiet moment; use [`Nyu::lively`] for a celebration.
    pub fn pose(pose: NyuPose) -> Self {
        Self::new(What::Pose(pose), true, ("nyu", pose as usize))
    }

    /// A scene by name; nothing for real errors (`LoadError`).
    pub fn scene(scene: NyuScene) -> Self {
        Self::new(
            What::Scene(scene),
            scene.calm(),
            ("nyu-scene", scene as usize),
        )
    }

    fn new(what: What, calm: bool, id: (&'static str, usize)) -> Self {
        Self {
            id: ElementId::NamedInteger(id.0.into(), id.1 as u64),
            what,
            size: 96.,
            motion: NyuMotion::None,
            calm,
            alt: None,
        }
    }

    /// Height in px; the width follows the pose.
    pub fn size(mut self, height: f32) -> Self {
        self.size = height;
        self
    }

    pub fn motion(mut self, motion: NyuMotion) -> Self {
        self.motion = motion;
        self
    }

    /// Not a quiet moment: hidden in `Ruhig`.
    pub fn lively(mut self) -> Self {
        self.calm = false;
        self
    }

    /// Leave out (the default) when the text next to her says it; else what she does.
    pub fn alt(mut self, alt: impl Into<SharedString>) -> Self {
        self.alt = Some(alt.into());
        self
    }

    /// A distinct id when the same pose is on screen twice with motion.
    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = id.into();
        self
    }

    /// Whether this Nyu would be drawn in the current mode (apps use it to drop her box).
    pub fn visible(&self, cx: &App) -> bool {
        let pose = match self.what {
            What::Pose(p) => Some(p),
            What::Scene(s) => scene_pose(s, cx),
        };
        pose.is_some()
            && match mode(cx) {
                NyuMode::Normal => true,
                NyuMode::Ruhig => self.calm,
                NyuMode::Aus => false,
            }
    }
}

impl RenderOnce for Nyu {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        if !self.visible(cx) {
            return div().into_any_element();
        }
        let pose = match self.what {
            What::Pose(p) => p,
            What::Scene(s) => scene_pose(s, cx).expect("visible checked the pose"),
        };
        let motion = if mode(cx) == NyuMode::Ruhig {
            NyuMotion::None
        } else {
            self.motion
        };
        let height = self.size;
        let colors = cx.uwu().colors;
        let missing = cx
            .try_global::<NyuState>()
            .map_or(NyuMissing::Outline, |s| s.poses.missing);
        let outline = move |label: &'static str| -> AnyElement {
            match missing {
                NyuMissing::Hidden => div().into_any_element(),
                NyuMissing::Outline => div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .h(px(height))
                    .w(px(height * 0.75))
                    .border_2()
                    .border_dashed()
                    .border_color(colors.border)
                    .rounded(px(size::RADIUS_CARD))
                    .text_size(px(size::TEXT_CAPTION))
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_color(colors.muted)
                    .child(label)
                    .into_any_element(),
            }
        };

        let double = height * window.scale_factor() > 256.;
        let picture = cx.default_global::<NyuState>().image(pose, double);
        let el: AnyElement = match picture {
            None => outline(pose.name()),
            Some((source, size)) => {
                let width = height * size.width / size.height;
                let name = pose.name();
                img(source)
                    .flex_none()
                    .h(px(height))
                    .w(px(width))
                    .with_fallback(move || outline(name))
                    .into_any_element()
            }
        };

        let frame = div()
            .id(self.id.clone())
            .flex_none()
            .relative()
            .when_some(self.alt, |d, alt| d.role(Role::Image).aria_label(alt))
            .child(el);
        match motion {
            NyuMotion::None => frame.into_any_element(),
            NyuMotion::Bob => frame
                .with_animation(
                    self.id,
                    gpui::Animation::new(Duration::from_millis(2600)).repeat(),
                    |d, t| {
                        let y = (t * std::f32::consts::TAU).sin().abs() * 6.;
                        d.top(px(-y))
                    },
                )
                .into_any_element(),
            NyuMotion::Hop => frame
                .with_animation(
                    self.id,
                    gpui::Animation::new(Duration::from_millis(560)),
                    |d, t| {
                        let y = (t * std::f32::consts::PI).sin() * 14.;
                        d.top(px(-y))
                    },
                )
                .into_any_element(),
        }
    }
}

/// Nyu waiting, with a line of text: a longer wait (connecting, starting up) or a long search.
/// She appears only after `delay` (default 800 ms), so quick waits stay calm. In `Ruhig` and
/// `Aus` only the text shows. Use a plain spinner inside buttons, and never for errors.
#[derive(IntoElement)]
pub struct NyuBusy {
    id: ElementId,
    label: SharedString,
    scene: NyuScene,
    size: f32,
    delay: Duration,
}

impl NyuBusy {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            scene: NyuScene::Waiting,
            size: 120.,
            delay: Duration::from_millis(800),
        }
    }

    /// A search that takes a while: Nyu with her magnifier.
    pub fn search(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self::new(id, label).scene(NyuScene::Search)
    }

    pub fn scene(mut self, scene: NyuScene) -> Self {
        self.scene = scene;
        self
    }

    pub fn size(mut self, height: f32) -> Self {
        self.size = height;
        self
    }

    pub fn delay(mut self, delay: Duration) -> Self {
        self.delay = delay;
        self
    }
}

/// A flag that turns true once `after` has passed, kept per element id while it stays on screen.
fn after(id: ElementId, after: Duration, window: &mut Window, cx: &mut App) -> bool {
    let state = window.use_keyed_state(id, cx, |_, cx| {
        if after.is_zero() {
            return true;
        }
        cx.spawn(async move |this, cx| {
            cx.background_executor().timer(after).await;
            this.update(cx, |done, cx| {
                *done = true;
                cx.notify();
            })
            .ok();
        })
        .detach();
        false
    });
    *state.read(cx)
}

impl RenderOnce for NyuBusy {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let shown = after(self.id.clone(), self.delay, window, cx);
        let colors = cx.uwu().colors;
        div()
            .id(self.id.clone())
            .role(Role::Status)
            .aria_label(self.label.clone())
            .flex()
            .flex_col()
            .items_center()
            .gap(px(12.))
            .when(shown, |d| {
                d.child(
                    Nyu::scene(self.scene)
                        .size(self.size)
                        .motion(NyuMotion::Bob)
                        .id(ElementId::Name(format!("{}-nyu", self.id).into())),
                )
            })
            .child(
                div()
                    .text_size(px(size::TEXT_META))
                    .text_color(colors.muted)
                    .child(self.label),
            )
    }
}

/// Nyu cheering once for a real event ("Gespeichert", new mail): a hop, then she leaves after
/// `stay` (default 1.6 s). Give each event its own id (e.g. a counter) so it plays again. Only in
/// `Normal`; she takes no clicks, so position her over the UI freely (e.g. `absolute()` in a
/// corner).
#[derive(IntoElement)]
pub struct NyuCheer {
    id: ElementId,
    scene: NyuScene,
    size: f32,
    stay: Duration,
}

impl NyuCheer {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            scene: NyuScene::Saved,
            size: 72.,
            stay: Duration::from_millis(1600),
        }
    }

    pub fn scene(mut self, scene: NyuScene) -> Self {
        self.scene = scene;
        self
    }

    pub fn size(mut self, height: f32) -> Self {
        self.size = height;
        self
    }

    pub fn stay(mut self, stay: Duration) -> Self {
        self.stay = stay;
        self
    }
}

impl RenderOnce for NyuCheer {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let gone = after(self.id.clone(), self.stay, window, cx);
        if gone {
            return div().into_any_element();
        }
        Nyu::scene(self.scene)
            .lively()
            .size(self.size)
            .motion(NyuMotion::Hop)
            .id(self.id)
            .into_any_element()
    }
}

/// An empty place (a new tab, an empty folder, no results): Nyu, a title and a line of text.
/// Without Nyu (mode `Aus`, or no picture) the text stays and the layout closes up.
#[derive(IntoElement)]
pub struct NyuEmpty {
    scene: NyuScene,
    title: SharedString,
    text: Option<SharedString>,
    action: Option<AnyElement>,
    compact: bool,
}

impl NyuEmpty {
    pub fn new(scene: NyuScene, title: impl Into<SharedString>) -> Self {
        Self {
            scene,
            title: title.into(),
            text: None,
            action: None,
            compact: false,
        }
    }

    pub fn text(mut self, text: impl Into<SharedString>) -> Self {
        self.text = Some(text.into());
        self
    }

    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.action = Some(action.into_any_element());
        self
    }

    /// Smaller Nyu (side panels, lists).
    pub fn compact(mut self, compact: bool) -> Self {
        self.compact = compact;
        self
    }
}

impl RenderOnce for NyuEmpty {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.uwu().colors;
        let nyu = Nyu::scene(self.scene).size(if self.compact { 110. } else { 170. });
        let show = nyu.visible(cx);
        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(px(8.))
            .text_center()
            .when(show, |d| d.child(div().mb(px(8.)).child(nyu)))
            .child(
                div()
                    .text_size(px(size::TEXT_TITLE))
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_color(colors.ink)
                    .child(self.title),
            )
            .when_some(self.text, |d, t| {
                d.child(
                    div()
                        .max_w(px(360.))
                        .text_size(px(size::TEXT_BODY))
                        .text_color(colors.muted)
                        .child(t),
                )
            })
            .when_some(self.action, |d, a| d.child(div().mt(px(8.)).child(a)))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_round_trip() {
        for pose in NyuPose::ALL {
            assert_eq!(NyuPose::from_name(pose.name()), Some(*pose));
        }
        assert_eq!(NyuPose::ALL.len(), 27);
    }

    #[test]
    fn real_errors_show_no_nyu() {
        assert_eq!(NyuScene::LoadError.pose_rule(), ScenePose::None);
    }

    #[test]
    fn lively_moments_are_not_calm() {
        for s in [
            NyuScene::Saved,
            NyuScene::Done,
            NyuScene::Waiting,
            NyuScene::Search,
        ] {
            assert!(!s.calm(), "{s:?}");
        }
        for s in [NyuScene::EmptyTab, NyuScene::Welcome, NyuScene::Offline] {
            assert!(s.calm(), "{s:?}");
        }
    }

    #[test]
    fn sizes_ignore_unknown_and_broken_entries() {
        let sizes = parse_sizes(
            br#"{"froh":{"width":256,"height":214},"party":{"width":1,"height":1},"lupe":{}}"#,
        );
        assert_eq!(sizes.len(), 1);
        assert_eq!(
            sizes[&NyuPose::Froh],
            PoseSize {
                width: 256.,
                height: 214.
            }
        );
        assert!(parse_sizes(b"not json").is_empty());
    }

    #[test]
    fn registering_reads_nothing() {
        let mut state = NyuState {
            poses: NyuPoses::dir("does/not/exist"),
            ..Default::default()
        };
        assert!(state.sizes.is_none());
        assert!(state.image(NyuPose::Froh, false).is_none());
        assert!(state.sizes.is_some());
    }
}
