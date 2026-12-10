import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultDownloadDir } from "@/lib/mock-data";
import type { AppSettings } from "@/types";

const defaults: AppSettings = {
  theme: "midnight",
  downloadDir: defaultDownloadDir(),
  filenameTemplate: "{provider}_{wallpaper_id}_{width}x{height}",
  maxConcurrent: 3,
  duplicateHandling: "rename",
  verifyChecksums: true,
  cacheSizeMb: 512,
  thumbnailMax: 800,
  reduceMotion: false,
  confirmBeforeDownload: false,
  wallhavenApiKey: "",
  wallhavenNsfw: false,
};

interface SettingsState {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaults,
      updateSettings: (patch) =>
        set({ settings: { ...get().settings, ...patch } }),
      resetSettings: () => set({ settings: defaults }),
    }),
    {
      name: "wallflow-settings",
      version: 1,
      // Persisted settings from older builds may miss newer keys. Merge over
      // the defaults so every field is always present.
      merge: (persisted, current) => {
        const saved = (persisted as Partial<SettingsState> | undefined)?.settings;
        return {
          ...current,
          settings: { ...defaults, ...saved },
        };
      },
    },
  ),
);
