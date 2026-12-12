import { createContext, useContext, type ReactNode } from "react";

/**
 * The few words the components say themselves (close buttons, window controls). German is the
 * source language of the suite; apps pass their own words through <UwuLabels> when the user
 * picked another language.
 */
export interface Labels {
  close: string;
  minimize: string;
  maximize: string;
  restore: string;
  settings: string;
  loading: string;
  back: string;
  search: string;
  closeSearch: string;
  clearSearch: string;
  pullToRefresh: string;
  releaseToRefresh: string;
  refreshing: string;
  decrease: string;
  increase: string;
  sidebar: string;
  actions: string;
  /** Read after a tap-to-copy row (ListRow `onCopy`): "Passwort, kopieren". */
  copy: string;
  /** CommandPalette: the dialog's name, the field's placeholder, no matches, the live count ("{count}"), the footer. */
  commands: string;
  commandPlaceholder: string;
  noResults: string;
  resultCount: string;
  commandHints: string;
  /** UploadButton: idle, a file hovering, the start ("{name}"), done, failed. */
  uploadIdle: string;
  uploadRelease: string;
  uploadStarted: string;
  uploadDone: string;
  uploadFailed: string;
  /** ListRow `onToggle`: the disclosure button of a row with children (folders). */
  expand: string;
  collapse: string;
  /** Secrets (PasswordInput, SecretField): the eye, Caps Lock, hidden, copy, the toast ("{seconds}"). */
  showSecret: string;
  hideSecret: string;
  capsLock: string;
  hiddenSecret: string;
  copySecret: string;
  copiedClears: string;
  /** Fingerprint: changed key, confirmed, the word form. */
  fingerprintChanged: string;
  fingerprintConfirmed: string;
  fingerprintShowWords: string;
  fingerprintHideWords: string;
}

export const LABELS_DE: Labels = {
  close: "Schließen",
  minimize: "Minimieren",
  maximize: "Maximieren",
  restore: "Verkleinern",
  settings: "Einstellungen",
  loading: "Lädt …",
  back: "Zurück",
  search: "Suchen",
  closeSearch: "Suche schließen",
  clearSearch: "Suche leeren",
  pullToRefresh: "Zum Aktualisieren ziehen",
  releaseToRefresh: "Loslassen zum Aktualisieren",
  refreshing: "Wird aktualisiert …",
  decrease: "Weniger",
  increase: "Mehr",
  sidebar: "Seitenleiste",
  actions: "Aktionen",
  copy: "kopieren",
  commands: "Befehle",
  commandPlaceholder: "Suchen …",
  noResults: "Keine Treffer",
  resultCount: "Treffer: {count}",
  commandHints: "↑ ↓ wählen · Enter ausführen · Esc schließen",
  uploadIdle: "Datei ablegen oder wählen",
  uploadRelease: "Loslassen zum Hochladen",
  uploadStarted: "{name} wird hochgeladen",
  uploadDone: "Hochgeladen",
  uploadFailed: "Hochladen fehlgeschlagen",
  expand: "Unterordner zeigen",
  collapse: "Unterordner ausblenden",
  showSecret: "Anzeigen",
  hideSecret: "Verbergen",
  capsLock: "Die Feststelltaste ist an.",
  hiddenSecret: "verdeckt",
  copySecret: "Kopieren",
  copiedClears: "Kopiert. Wird in {seconds} s gelöscht.",
  fingerprintChanged:
    "Dieser Schlüssel ist nicht der, den du zuletzt bestätigt hast. Verbinde dich nur, wenn du weißt, warum er sich geändert hat.",
  fingerprintConfirmed: "Bestätigt",
  fingerprintShowWords: "Als Wörter zeigen",
  fingerprintHideWords: "Wörter ausblenden",
};

export const LABELS_EN: Labels = {
  close: "Close",
  minimize: "Minimize",
  maximize: "Maximize",
  restore: "Restore",
  settings: "Settings",
  loading: "Loading…",
  back: "Back",
  search: "Search",
  closeSearch: "Close search",
  clearSearch: "Clear search",
  pullToRefresh: "Pull to refresh",
  releaseToRefresh: "Release to refresh",
  refreshing: "Refreshing…",
  decrease: "Decrease",
  increase: "Increase",
  sidebar: "Sidebar",
  actions: "Actions",
  copy: "copy",
  commands: "Commands",
  commandPlaceholder: "Search…",
  noResults: "No results",
  resultCount: "Results: {count}",
  commandHints: "↑ ↓ choose · Enter run · Esc close",
  uploadIdle: "Drop a file or choose one",
  uploadRelease: "Release to upload",
  uploadStarted: "Uploading {name}",
  uploadDone: "Uploaded",
  uploadFailed: "Upload failed",
  expand: "Show subfolders",
  collapse: "Hide subfolders",
  showSecret: "Show",
  hideSecret: "Hide",
  capsLock: "Caps Lock is on.",
  hiddenSecret: "hidden",
  copySecret: "Copy",
  copiedClears: "Copied. Cleared in {seconds} s.",
  fingerprintChanged: "This is not the key you confirmed last time. Only connect if you know why it changed.",
  fingerprintConfirmed: "Confirmed",
  fingerprintShowWords: "Show as words",
  fingerprintHideWords: "Hide words",
};

const LabelsContext = createContext<Labels>(LABELS_DE);

export function UwuLabels({ labels, children }: { labels: Partial<Labels> | "de" | "en"; children: ReactNode }) {
  const value = labels === "de" ? LABELS_DE : labels === "en" ? LABELS_EN : { ...LABELS_DE, ...labels };
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
}

export function useLabels() {
  return useContext(LabelsContext);
}
