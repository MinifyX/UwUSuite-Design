# System look

For surfaces that belong to the system and not to an app: desktop, taskbar,
window frames, file manager, settings, dialogs of the system. Apps use
[color](color.md) with their accent.

## Idea

- **Neutral base:** greys without a pink tint. The system stays in the
  background; the apps bring the colour.
- **Small colourful touches:** a bit of rainbow where the system waits or helps,
  such as the arc of the turning logo. Small, rare, and never needed to understand
  something.
- **No mascot:** names and symbols are plain ("Dateien", not a brand name). Nyu
  doesn't appear by herself. Who wants it more playful can choose that.

## Colours

Light theme. `ink`, `muted` and `accent` reach at least 4.5:1 on canvas, surface
and elevated, `control` 3:1. `danger` reaches 4.5:1 only on surface, so red text
stays there. `faint` is only for disabled text.

| Role          | Value                 | Use                                     |
| ------------- | --------------------- | --------------------------------------- |
| canvas        | `#f5f5f7`             | Behind everything in a window           |
| surface       | `#ffffff`             | Title bars, lists, cards                |
| elevated      | `#efeff2`             | Under the pointer                       |
| ink           | `#1b1a1f`             | Text                                    |
| muted         | `#6b6a72`             | Second-level text                       |
| faint         | `#a2a1a9`             | Disabled text                           |
| hairline      | `#e8e8ec`             | Dividers                                |
| border        | `#d9d9df`             | Windows, buttons, menus                 |
| control       | `#86858e`             | Outline of everything that takes input  |
| accent        | `#5f5d66`             | The primary action and the selection    |
| danger        | `#d92d44`             | Same as in the apps                     |
| desktop       | `#dcdfe6` → `#b9bec9` | Background, from top to bottom          |
| terminal      | `#16151a`             | Console, with text in `#ececf0`         |
| rainbow (six) | see below             | Small touches, blending into each other |

Rainbow, in this order and back to the start: `#ff4d8d`, `#ff9a3c`, `#ffd93b`,
`#3ddc84`, `#38b6ff`, `#9b5cff`. It starts with the brand pink.

## Rainbow: do and don't

- Do use it for one small moving or drawn detail at a time: sand, a question
  mark, a pin.
- Do put it inside a dark outline or a white rim, so it has contrast on any
  background.
- Don't use it for surfaces, text, borders, buttons or progress in per cent.
- Don't use it to carry meaning: a warning is `danger` with a symbol and words.
- Don't let two of them move side by side.

## Tint

The user can put everything into one colour, as on Apple's systems. It is off by default and set under
Darstellung: eight colours and one of their own.

- **Icons** keep their shape: dark parts become a dark shade of the colour, light parts almost white. The files
  don't change, only the drawing.
- **Accent** takes the colour, darkened until white text on it reaches 4.5:1.
- **Surfaces** take a hint of it: surface 4 %, canvas 9 %, elevated 16 %, hairline 17 %, border 28 %, control
  59 %. Very dark colours are lightened first, so `muted` text keeps at least 3.9:1 there.
- **Not tinted:** text, `danger`, the window buttons, wallpapers and the logo.

## Logo press

The ring and the dot of the NyuOS logo hang on springs. The same motion runs in the start button and on nyuos.de.

- **Only what is drawn reacts.** The gaps are not part of the button. On the website the ring and the dot press
  separately; the small start button is one target.
- **Held means down.** It gives way on press, stays down while held and swings back on release. A short tap still
  shows at least 70 ms.
- **Depth:** 5 % for the big ring, 12 % at button size, 20 % for the dot.
- **Spring** (stiffness, damping per second): 2600 and 95 going down, 700 and 24 coming back, so it swings over
  once and rests.
- **Turn:** a press on the ring sends the colour round once in 600 ms. A press during a turn finishes it faster
  instead of jumping back to the start. With reduced motion nothing moves.

## Logo loading

The NyuOS logo is also the loading symbol of the system. The coloured arc grows once around the ring, then its end
catches up, and it starts again.

- One round takes 1.25 s, twice as long as after a press. Both ends of the arc only ever move forward, and every
  round starts and ends with the resting logo.
- The ring is ink on light ground and white on dark ground. It works from 24 px up.
- Use it only while something is really waiting: the start of the system (96 px, with "NyuOS startet" below), an
  address from the router, the time from a server. Put it at the right end of the row, next to a line that says what
  it is waiting for.
- Never make anything take longer to show it. If the start takes more than 10 s, the system shows its messages.
- One at a time. Known progress keeps its bar. The mouse pointer turns the same logo.
- Ink and colour never lie on top of each other: draw ink only where the coloured arc leaves the ring free. Otherwise
  a dark line shines through at the smooth edges.
- With reduced motion, show the resting logo and the text.

## Website

nyuos.de uses the same greys, the same ring and a bar like the taskbar, but at the top.

- **Bar:** fixed 14 px below the top edge, 1240 px wide at most, corners 17 px, white at 78 % over a blur. The ring
  and the name are on the left and lead back up, the links are on the right. A short rainbow line marks the
  section on screen.
- **Rainbow line:** 20 × 3 px. When the section changes it glides to the next link instead of jumping. The front end
  leads (0.36 s), the back end catches up (0.56 s), and both swing over a little. It fades in at the first section
  and out at the top of the page. With reduced motion it changes place at once.
- **Up to 820 px:** the links fold behind a menu button with three lines that turn into a cross. The open bar is
  94 % white, each link is 54 px high. Choosing a link, Escape or a tap outside closes it.
- **Welcome:** when somebody opens the page afresh. On a dark ground the dot appears, the ring draws itself, the
  rainbow part comes last, then "Willkommen bei NyuOS". After 3.5 s the ring flies onto the big one of the page in
  about 1 s.
- **Never in the way:** a click, a key or scrolling skips it. It does not run with reduced motion or on a link to a
  section, on reload, on going back or when coming from a subpage. Nothing is stored in the browser without consent.
- **Page text:** heading, text and bar fade in one after the other (1.2 s each, 0.25 s apart) while the ring lands.
  Nothing pops in.
- **Consent:** a small card at the bottom right, full width on phones, asks whether the browser may remember the
  welcome. It comes only after the text is there. Both answers have the same size and colour. "Merken" stores one
  entry, "Nicht merken" stores nothing. "Speicher-Einstellung" in the footer opens the card again.

## Fields, calendar and wizards

For the controls that the system draws for programs. A `DatePicker` in the package should look the same.

- **Fields:** 32 px high with a `control` outline. With focus the outline is 2 px in `accent`, and the selected part
  is filled with white text on it.
- **Chevrons** for opening, paging and counting: 1.4 px, round ends, smooth edges, `muted`, and `faint` when disabled.
- **Calendar:** a card with 12 px corners, each day 33 × 28 px. The chosen day is filled with `accent`, today has an
  outline, days of the neighbouring months are `muted`. Week numbers are optional, on the left behind a hairline.
  The last line leads back to today. Opened from a field, it sits 4 px below it.
- **List headers** can be resized and reordered. Titles line up with their values, on the right as well. The sort
  arrow is the same fine chevron.
- **Dragging:** a white card hangs below the pointer, 14 px right and 12 px down from its tip: 30 px high, 8 px corners,
  a `border` outline, a soft shadow, 92 % opaque. It shows the name, and the icon if there is one. Only the target is
  filled, the dragged item turns pale. Pictures that a program brings stay as they are, at 75 %.
- **Selected picture in text:** a 2 px `accent` frame and a 19 % `accent` tint. The picture stays recognisable, so it is
  never filled.
- **Wizard:** a white head with the title (16 px, semibold) and one grey line, then the content with 18 px around it.
  At the bottom right: back, next (filled) and, a little apart, cancel. On the last page "Fertig" takes the place of
  next.

## Submenus

An open submenu stays open while the pointer is heading for it. Lines from the pointer to all four corners of the
submenu span an invisible area, and every move of the pointer spans it anew from where the pointer is now.

- **Inside the area** the submenu stays, even while the pointer crosses other items.
- **Outside, on another item,** the menu switches at once.
- **Next to the menu** nothing closes, so a small slip costs nothing.
- **The first 4 px** decide nothing: single steps of a mouse always go straight.

This holds for every menu: menu bars, context menus and menus inside menus.

## System apps

Settings, system monitor and files share their parts.

- **Sidebar:** on `surface`, the content next to it on `canvas` with a 28 px margin. Below 640 px it goes away.
- **Page marks:** a white mark on a coloured square, 24 × 24 px, corners 7 px. The current page sits on `elevated`,
  its mark keeps its colour. The colours only help to find a page, the name always stands next to them.
- **Titles:** the name of the app is only in the title bar. The page has its own large title, buttons for the page
  are to the right of it.
- **Rows:** white cards with hairlines, 44 px per row, 60 px with a second line.
- **Two views:** both names side by side on `elevated`, the chosen one filled with `accent`.
- **Sub-pages:** the title names the way: an arrow back, the parent page in `muted`, then the page itself.
- **Tabs:** they sit in the title bar next to the window buttons, 42 px high. The active one has the colour of the
  content.
- **Amounts:** a bar always comes with text for the amount and the share. Both ends are round, on the filled part and
  on the rest. A very small share becomes a dot.
- **Preview:** a choice about looks or motion shows a small preview. It only runs under the pointer or with focus.
- **Choosing a program:** one row per task with the current program, the choice is one level deeper. Each program names
  its source and says "Installiert" or "Nicht installiert". A missing one downloads when chosen, with bar, percent and
  "Abbrechen", and a note below always says that it comes from the official site of its maker.
- **Question for administrator rights:** a white card, 540 px wide, over a dark veil (`#14121a` at 45 %). It names the
  program, its maker, the file and the task in full. "Nicht erlauben" is preselected, "Erlauben" is filled, and for
  the first 800 ms the card takes no answer, so nobody agrees by accident.

## Approved designs

Approved on 2026-12-24 and 2026-12-25. Everything here is built except the muted and dark look. The full
description is in the private repo `NyuOS-Design`.

- **Taskbar:** a bar or a centred dock, in one of three materials: solid, frosted or glass. Bar and frosted are the
  default. Glass is clear instead of milky: windows show through, the edge bends the picture with a trace of colour,
  and a light tint keeps text readable. It is only for controls above the content, never on other glass. On dark
  ground it turns dark and its text light.
- **Start menu:** search on top, then pinned programs, recently used ones and all programs as tiles per category. A
  category opens one level deeper, "A bis Z" lists everything.
- **Storage:** two halves. Folders by size on the left, the same as tiles, file types or largest files on the right. A
  click marks both sides, and a folder keeps its colour on both.
- **Start menu and calendar:** they open "one after another". The panel grows from 94 % in 200 ms, the rows follow from
  below, 13 ms apart, about 330 ms in total. Settings also offer unfold, slide up, circle and off.
- **Clock to sign-in:** clock, ring, picture, name and field follow each other on springs with a small overshoot. A
  wrong password shakes the field and says why in text.
- **Desktop:** the bin is at the top left. Dragged files hang on the pointer as a stack with their number.
- **Light, muted, dark, by time of day:** muted turns white into a calm grey. The way to dark is first muted, then a
  swap in under half a second, because halfway text and surface would have the same grey. The swap waits while someone
  types or a program is in full screen.
- **Edges:** logo, programs and clock react up to the last pixel of the screen, although the bar floats.

## Measures

| What                                   | Size  |
| -------------------------------------- | ----- |
| Corner of a window                     | 12 px |
| Corner of buttons, fields, lists       | 8 px  |
| Minimise, maximise, close (each, wide) | 31 px |
| Taskbar                                | 50 px |
| Text                                   | 14 px |
| Text in title bars and status bars     | 13 px |

Fonts are UwU Sans and, in the console, UwU Console. Curves, circles and check
marks are always drawn with smooth edges, also in old programs that draw
themselves. Icons are averaged when they shrink, pixels are never just dropped.

When a program draws its own tabs, the system draws their frame: the active tab
stands out by 2 px on every side, with a `control` border, a light inner edge
and 4 px corners at the top. The other tabs get a `border` frame.

Behind a rounded corner sits the colour of whatever lies there, never a white
rest. A combo box is one line of text plus 8 px tall. The menu is only pale
while its window is in the background.

## Pointers

See [cursors](cursors.md).
