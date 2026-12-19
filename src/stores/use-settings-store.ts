import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultDownloadDir } from "@/lib/mock-data";
import type { AppSettings, Purity } from "@/types";

let resolvedDefaultDownloadDir = defaultDownloadDir();

const defaults: AppSettings = {
  theme: "midnight",
  downloadDir: defaultDownloadDir(),
  filenameTemplate: "{provider}_{wallpaper_id}_{width}x{height}",
  maxConcurrent: 3,
  duplicateHandling: "skip",
  verifyChecksums: true,
  cacheSizeMb: 512,
  thumbnailMax: 800,
  reduceMotion: false,
  confirmBeforeDownload: false,
  wallhavenApiKey: "",
  purity: ["sfw"],
};

/**
 * Purity used to live in the filter store. Read it once so updating from a
 * build that had Sketchy/NSFW enabled there does not silently reset the user.
 */
function legacyFilterPurity(): Purity[] | null {
  try {
    const raw = localStorage.getItem("wallflow-filters");
    if (!raw) return null;
    const stored = JSON.parse(raw) as { state?: { purity?: unknown } };
    const purity = stored.state?.purity;
    if (!Array.isArray(purity) || purity.length === 0) return null;
    const valid = purity.filter(
      (entry): entry is Purity =>
        entry === "sfw" || entry === "sketchy" || entry === "nsfw",
    );
    return valid.length > 0 ? valid : null;
  } catch {
    return null;
  }
}

interface SettingsState {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  adoptPlatformDefaultDownloadDir: (resolved: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaults,
      updateSettings: (patch) =>
        set({ settings: { ...get().settings, ...patch } }),
      resetSettings: () =>
        set({
          settings: { ...defaults, downloadDir: resolvedDefaultDownloadDir },
        }),
      adoptPlatformDefaultDownloadDir: (resolved) => {
        // Only replace the placeholder default; keep any folder the user chose.
        const current = get().settings.downloadDir;
        const isPlaceholder =
          current === defaultDownloadDir() ||
          current === resolvedDefaultDownloadDir;
        resolvedDefaultDownloadDir = resolved;
        if (isPlaceholder) {
          set({ settings: { ...get().settings, downloadDir: resolved } });
        }
      },
    }),
    {
      name: "wallflow-settings",
      version: 1,
      // Persisted settings from older builds may miss newer keys. Merge over
      // the defaults so every field is always present.
      merge: (persisted, current) => {
        const saved = (persisted as Partial<SettingsState> | undefined)?.settings;
        const merged = { ...defaults, ...saved } as AppSettings & {
          wallhavenNsfw?: unknown;
        };
        // Purity is a global preference; never let an old/empty value disable
        // every Wallhaven classification. `wallhavenNsfw` was replaced by the
        // three-way purity list, so drop it from older snapshots.
        delete merged.wallhavenNsfw;
        const hasSavedPurity =
          Array.isArray(saved?.purity) && saved.purity.length > 0;
        if (!hasSavedPurity) {
          merged.purity = legacyFilterPurity() ?? defaults.purity;
        }
        return { ...current, settings: merged };
      },
    },
  ),
);
