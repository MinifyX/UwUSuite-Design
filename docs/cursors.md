# Pointers

The Nyu pointers are the mouse pointers of the suite's look, to install in
Windows or macOS. They are drawn by `cursors/draw.mjs` from strokes and shapes,
so every size is sharp and there are no picture files to keep in step.

## Download

Both are attached to every
[release](https://github.com/MinifyX/UwUSuite-Design/releases/latest).

| System         | File                      | How                                                                            |
| -------------- | ------------------------- | ------------------------------------------------------------------------------ |
| Windows 10, 11 | `nyu-cursors-windows.zip` | Extract, right-click `install.inf` → Install, pick "Nyu" in the mouse settings |
| macOS          | `nyu-cursors-macos.zip`   | Open `nyu.cape` with [Mousecape](https://github.com/alexzielenski/Mousecape)   |

macOS has no setting for other pointers, so it needs Mousecape. The `.cape` file
follows Mousecape's format but has not been tried on a Mac yet.

## Rules

- **Ink and rim:** dark ink `#1b1a1f` in a white rim of 1.1 units, equally wide
  everywhere. That keeps a pointer visible on light, dark and busy backgrounds.
- **Round:** round stroke ends and corners, strokes at least 1 unit wide, bows are real arcs.
- **Colour only where it says something:** rainbow while waiting and next to the
  arrow (help, place, person), red for "not available". The arrow, the hand and
  the resize pointers have no colour.
- **Never colour alone:** every pointer can be told by its shape.
- **Waiting:** the NyuOS logo turns, one round takes 1.25 seconds (docs/system.md →
  Logo loading). Next to the arrow it is small: the computer works, but you can go
  on. Where the arc is coloured, no ink shows at its edges.
- **Quiet:** nothing else moves, no trail, no glow, no shadow, no Nyu.

## In apps

Apps don't ship or set pointers. They use the CSS keywords (`pointer`, `text`,
`wait`, `progress`, `not-allowed`, `ew-resize` …) and get whatever the person has
installed.

## Changing them

The grid is 32 × 32, `spot` is where the pointer points. Run `pnpm build:cursors`
for both systems' files in `dist-cursors/`, and look at the section "Zeiger" in
the styleguide. The tests check that nothing touches the edge of its picture.
Windows refuses an animated pointer whose single picture is larger than 128 KB.
