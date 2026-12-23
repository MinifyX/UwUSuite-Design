# App icons v2

New icons for every UwUSuite app, without Nyu. Each icon shows what its app does and stays readable in a 24 px
taskbar. All icons share one style: a soft pastel pink sticker (no magenta) with light from the top, a white
"paper" part, a dark outline and a white die-cut edge with a soft shadow. On the pale pink tile one or two sparkles or a heart sit in
the corners, arranged differently for every app (`PROPS` in `generate.mjs`). The taskbar icon is the sticker alone,
without sparkles. There are no faces.

| App       | Motif                                        |
| --------- | -------------------------------------------- |
| UwUSuite  | 2 × 2 app tiles, tipped a little             |
| UwUMail   | open envelope with a letter, straight        |
| UwUFiles  | closed folder with a tab                     |
| UwUDocs   | document with a folded corner and a check    |
| UwUNotes  | spiral pad with code lines and a pencil      |
| UwULock   | padlock with a metal shackle and a keyhole   |
| UwUSSH    | terminal window with `>_`                    |
| UwURDP    | monitor with a window and a pointer          |
| UwUMirror | phone with an arrow to a screen              |
| uwukeygen | key, tilted                                  |
| UwUMouse  | mouse with chevrons left and right           |
| UwUSweep  | trash can, lid open, an app tile dropping in |
| UwUDNS    | globe                                        |
| UwUAuth   | ID card on a clip, photo and a gold check    |
| UwUStatus | status page with uptime bars, a green check  |
| UwUPulse  | smartwatch with a heart and a pulse line     |

- `icons/<app>-taskbar-icon.svg` is the object alone. Use it for the taskbar, the dock and the window icon.
- `icons/<app>-app-icon.svg` is the object on the tile. Use it for stores, the website and launchers.
- `generate.mjs` writes both files, copies for the styleguide (`styleguide/public/apps/`) and `preview.html`, a sheet showing the taskbars at 24, 32 and 48 px on dark and
  light. Run it with `node brand/app-icons-v2/generate.mjs`.
- `preview.png` is a render of that sheet.
- `drafts/` holds the variant scripts and renders that the motifs were chosen from: Mail a, Files 1, RDP r1 and
  Mirror m4.

Still open:

- simplified cuts for 16–20 px
- mono symbols for the menu bar, tray, Linux symbolic icons and Android notifications
- `uwu-icons` exports for MSIX unplated, Android adaptive and monochrome, and Linux hicolor
- `.icon` files from Icon Composer
- moving the icons into the app repos
