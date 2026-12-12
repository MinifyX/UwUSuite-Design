# Motion

Motion is short and soft, with a little spring. It explains where something
comes from. It is never the point, and it can always be turned off.

## Tokens

| Token                                   | Value                               | Use                                              |
| --------------------------------------- | ----------------------------------- | ------------------------------------------------ |
| `--uwu-duration-fast`                   | 150 ms                              | Colour changes, hover, buttons (`duration-150`)  |
| `--uwu-duration-base`                   | 200 ms                              | Switches, avatars fading in                      |
| `--uwu-duration-enter`                  | 220 ms                              | Things coming in (toast, drawer)                 |
| `--uwu-duration-count`                  | 600ms                               | Numbers counting up, bars filling                |
| `--uwu-duration-reveal`                 | 480ms                               | The circle reveal                                |
| `--uwu-stagger-step`                    | 40ms                                | Delay between staggered cards (max. 8 steps)     |
| `--uwu-duration-leave`                  | 160ms                               | Things going away (`leave()`)                    |
| `--uwu-duration-theme`                  | 240ms                               | Cross-fade on a theme or accent change           |
| `--uwu-duration-highlight`              | 1600ms                              | A new row's tint fading out (`data-uwu-new`)     |
| `--uwu-delay-tooltip`                   | 500ms                               | Hover before a tooltip; focus shows at once      |
| `--uwu-delay-submenu`                   | 200ms                               | Hover before a submenu opens                     |
| `--uwu-delay-preview`                   | 700ms                               | Hover before a link or file preview              |
| `--uwu-delay-spinner`                   | 400ms                               | No spinner or skeleton for faster answers        |
| `--uwu-spinner-min`                     | 500ms                               | A spinner that appeared stays at least this long |
| `--uwu-toast-info`, `-error`, `-action` | 5 s, 9 s, 10 s                      | Toast lifetimes; held while hovered or focused   |
| `--uwu-ease-out`                        | `cubic-bezier(0.2, 0.9, 0.3, 1)`    | Default                                          |
| `--uwu-ease-pop`                        | `cubic-bezier(0.2, 0.9, 0.3, 1.3)`  | Popups with a little overshoot                   |
| `--uwu-ease-spring`                     | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Website, installer, Nyu                          |

## Animations (Tailwind)

| Utility              | Keyframes                                 | Use                                               |
| -------------------- | ----------------------------------------- | ------------------------------------------------- |
| `animate-pop`        | `uwu-pop` 180 ms, scale 0.94 → 1 and fade | Menus, dialogs (`open:animate-pop`), empty states |
| `animate-slide-up`   | `uwu-slide-up` 220 ms, 12 px              | Toasts                                            |
| `animate-fade`       | `uwu-fade` 160 ms                         | Cross-fades                                       |
| `animate-drawer`     | `uwu-drawer` 220 ms                       | Phone sidebar from the left                       |
| `animate-screen-in`  | `uwu-screen-in` 220 ms                    | Phone detail screen from the right                |
| `animate-wiggle`     | `uwu-wiggle` 600 ms, ±6°                  | "Something's missing here"                        |
| `animate-pulse-soft` | `uwu-pulse` 1 s                           | Connecting dots                                   |
| `animate-spin`       |                                           | Spinners                                          |

Pressed buttons use `active:scale-[0.97]`. For Nyu's motion, see
[nyu.md](nyu.md).

## Page and dashboard motion (1.15)

Four effects that make an app feel alive without getting in the way. All of them are static
under reduced motion and never delay input.

| Effect            | How                                                                                                                                                                                                                                                                                          | Where                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Circle reveal     | `revealFrom(target, origin?)`: `target` is uncovered by a circle growing from `origin` (an element, a point, or the first `[data-uwu-reveal-origin]`), over `--uwu-reveal-backdrop`.                                                                                                         | Once: app start, after unlocking, after signing in. Never on every page. |
| Count-up and fill | `StatTile` with a numeric `value` (optional `format`) counts up via `CountUp`; `ProgressBar` and `UploadButton` fill from 0 the first time; the upload check lands with `uwu-upload-check`. Changes animate from the old value. Screen readers get only the final value.                     | Overviews, quotas, dashboards.                                           |
| Page change       | Give the element that changes per page `key={route}` and `className="uwu-page"` (fade); put `uwu-stagger` on a grid or list so its children come in one after the other.                                                                                                                     | Main content area. Not lists that page or scroll.                        |
| Sliding pill      | Put `<NavIndicator />` inside the nav. It finds the row with `aria-current` or `aria-selected="true"`, draws the active background as one pill and slides it. The rows' own active background goes transparent while it is there; text colour, weight and high-contrast outline stay theirs. | Sidebars, rails, header navs, segmented tabs.                            |

## States and timing (1.24)

What happens between "clicked" and "done", and around the edges of a window. The rules for when
to show what are in [states.md](states.md).

| Part                      | How                                                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Waiting                   | `useDelayedVisible(busy)` → show the spinner or `<Skeleton>` only after 400 ms, then for at least 500 ms. Container gets `aria-busy`.         |
| Skeleton                  | `<Skeleton lines={3} />` or `<Skeleton className="size-10 rounded-full" />`: the shape of what comes, a soft shimmer, static when reduced.    |
| New rows                  | `data-uwu-new` on a row that just arrived (one render): it slides in and its accent tint fades out over 1.6 s.                                |
| Leaving rows              | `leave(element, () => remove(id))`: fades and lifts out in 160 ms, then removes. The list closes the gap with `useFlip`.                      |
| Scroll header             | `className="uwu-scroll-header"` plus `data-scrolled={useScrolled(ref) \|\| undefined}`: a line and a soft shadow once content is under it.    |
| Theme and accent          | `useAppearance` cross-fades later changes through the View Transitions API (240 ms); the first paint never animates.                          |
| Shared element            | `viewTransition(() => navigate(id))` with `style={sharedName("avatar", id)}` on both sides: the avatar flies from the row to the page.        |
| Charts                    | `uwu-grow-y` on bars (`uwu-grow-x` for horizontal ones), `--uwu-i` for the order: they grow from the axis over 600 ms.                        |
| Inactive window           | `useWindowActive()` writes `data-window`; selection turns grey and the nav pill loses its colour, like native windows.                        |
| Printing                  | `print.css`: light theme, no title bar, toasts or tooltips, no motion; `data-uwu-no-print` hides more, `uwu-print-links` prints link targets. |
| Chinese, Japanese, Korean | `lang="ja"` (or `zh`, `ko`) drops the extra tracking and puts the system's CJK faces after UwU Sans.                                          |

## Drag and drop

`src/lib/dragDrop.ts` with `dragdrop.css`. The row calls `startDrag(event, { data, cards, count })`
in `onDragStart`; a target spreads `useDropTarget({ accepts, onDrop, onSpringOpen }).props`.

- The ghost: the front card shows title and detail (sender, subject), up to two blank cards fan
  out behind it, a badge counts more than one. It floats above-right of the pointer so the row
  under it stays readable, rests at −2° and swings up to ±9° with the movement.
- Targets: `data-uwu-drop` is `ready`, `over` (pink tint, `--uwu-pink-solid` ring, a short breath)
  or `blocked` (dimmed; the OS shows not-allowed). Collapsed folders open after 600 ms.
- Drop: the card flies (360 ms) into the target, the target bounces (`data-uwu-landed`) and its
  `Badge` pops; the list closes the gap with `useFlip` (280 ms).
- The drop's data is kept in the module, never read back from the DataTransfer.
- Reduced motion: no tilt, no flight, no bounce; the card follows the pointer and is gone on drop.
- **Pointer mode (2.1)** for Tauri on Windows, whose file drop swallows HTML5 drag events:
  `startPointerDrag(event, { data, cards, accept, onDrop })` from `onPointerDown`. Targets carry
  `data-uwu-pointer-drop`; `accept(element, point)` answers `before`, `after` or `inside`
  (`edgeByHalf` for rows). Inside lights up like `over`, before/after draw a 2 px accent line. The
  drag starts after 5 px, Esc cancels, the click after a drag is swallowed.

## Reduced motion

Darstellung → Animationen: System · An · Aus resolves against
`prefers-reduced-motion` into `<html data-motion="full|reduced">`. With
`reduced`:

- every animation and transition collapses to 1 ms and runs once (`base.css`),
- Nyu holds still and the flying Nyu is hidden (`nyu.css`),
- smooth scrolling is off.

## Don't

- Don't hop on every sync, and don't run endless loops outside Nyu scenes and
  "connecting" dots.
- Don't make anything wait for an animation before it accepts input.
- Don't use durations outside the tokens, or an animation that `data-motion`
  doesn't turn off.
