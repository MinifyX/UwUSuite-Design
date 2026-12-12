# Density and platforms

## Three densities

Carbon (table sizes xs–xl), Fluent 2 (sizes per control) and Spectrum (desktop and mobile scales) all show it: one
density does not fit a terminal tool **and** a mail app **and** a phone.

`<html data-density="compact|default|touch">`, set under **Darstellung → Dichte** (System · Kompakt · Normal). "System"
picks `touch` for a coarse pointer (`pointer: coarse`), otherwise `default`.

| Token             | Compact          | Default           | Touch           |
| ----------------- | ---------------- | ----------------- | --------------- |
| Button height     | `control-sm` 32  | `control-md` 40   | `control-lg` 48 |
| Field height      | 36               | `field-height` 44 | 48              |
| Table or list row | `row-compact` 32 | `row-default` 40  | `row-touch` 52  |
| Sidebar row       | 32               | 36                | 44              |
| Card padding      | `space-4`        | `space-5`         | `space-5`       |
| Smallest target   | 32               | 32                | 44              |

Type size does **not** change with density. It follows the system's text size alone, as in 1.x. Type and density are
two separate controls; mixing them keeps people with large text from compact layouts.

**Default per app:** UwUSSH, UwURDP and UwULock (vault list) start compact, UwUMail and UwUNotes default, every app on
phones touch.

## Platforms

Platform fit is a strength of 1.x and stays as it is: own title bar on Windows and Linux, native title bar and menu bar
on macOS, Liquid Glass on iOS 26, Material 3 on Android, a type scale per platform.

New in 2.0:

- **Native token package.** `UwUTokens.swift` and `UwUTokens.kt` are generated from the same JSON. Native sheets and
  widgets stop copying hex values.
- **Windows 11.** Mica as window background stays off; the suite carries its warmth through the canvas. `forced-colors`
  (Windows contrast themes) is tested per component, not only on the focus ring.
- **Linux.** The GTK accent colour is not taken over. The suite has one accent, and it is part of the brand.
- **Platform differences are documented, not hidden.** Every component says what differs on which platform, as
  Spectrum and Material do.
