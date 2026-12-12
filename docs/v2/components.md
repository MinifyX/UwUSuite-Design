# Components 2.0

1.20 has 23 desktop components (Button, Card, CommandPalette, Dialog, Field, Menu, Segmented, Switch, Tabs, TitleBar,
Toaster, Tooltip and more) and a mobile layer. The order below follows the question Carbon, Polaris and Fluent had to
answer: **what do the apps rebuild themselves today?**

## First (2.0)

| Component                                           | Why                                                                                                                                          | Prior art                             |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `Table`                                             | UwUSSH hosts, UwULock vault, UwUMirror devices, server admin. Sorting, selection, density, sticky header, keyboard per the ARIA grid pattern | Carbon DataTable, Fluent DataGrid     |
| `Combobox` / `Select`                               | account picker, folders, key type. Native `<select>` or app-made today                                                                       | Fluent Combobox, Polaris Autocomplete |
| `Checkbox` · `Radio`                                | only base styles in CSS today (`accent-color`), not components with label, help and error                                                    | all                                   |
| `Banner`                                            | page-wide notices (offline, key changed, update). Toasts are misused for this today                                                          | Polaris Banner, Primer Banner         |
| `Skeleton`                                          | loading without a desert of spinners                                                                                                         | Carbon, Polaris                       |
| `SecretField` · `Fingerprint` (2.1) · `ArmedButton` | see [security patterns](security-patterns.md)                                                                                                | own                                   |

## Later (2.x)

`TreeView` (folders in UwUNotes and UwUFiles), `DatePicker` (share expiry), `Popover` (free, not only menus),
`Breadcrumb`, `Pagination` for server UIs, `Kbd` for shortcuts, `SplitButton` ("Senden ▾ später senden"), a desktop
`Stepper` (mobile has one).

## What stays out of the package

As in 1.x: what needs an app's data or router stays in the app, built from package parts. New is the **rule of three**:
when a third app builds the same pattern, it becomes a proposal for the package (see [governance](governance.md)).

## Every component has

1. A lifecycle status (`experimental` · `beta` · `stable` · `deprecated`) in the export and the docs.
2. Every state: default, hover, focus, pressed, disabled, error, loading, empty.
3. Every density and all four themes in the screenshot test.
4. A keyboard table and its row in the screen-reader matrix.
5. Platform differences, if there are any.
6. Neutral and playful copy, if the component has text of its own.
