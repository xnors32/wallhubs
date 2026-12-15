import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SortKey, Wallpaper } from "@/types";

const filterDefaults = {
  category: null as string | null,
  sort: "relevance" as SortKey,
  aspect: null as string | null,
  minWidth: null as number | null,
};

interface AppState {
  searchInput: string;
  query: string;
  category: string | null;
  sort: SortKey;
  aspect: string | null;
  minWidth: number | null;

  preview: Wallpaper | null;
  selectionMode: boolean;
  selectedIds: string[];
  searchOpen: boolean;
  filtersOpen: boolean;

  setSearchInput: (value: string) => void;
  commitSearch: (value: string) => void;
  clearSearch: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openFilters: () => void;
  closeFilters: () => void;
  setCategory: (category: string | null) => void;
  setSort: (sort: SortKey) => void;
  setAspect: (aspect: string | null) => void;
  setMinWidth: (width: number | null) => void;
  resetFilters: () => void;

  openPreview: (wallpaper: Wallpaper) => void;
  closePreview: () => void;

  toggleSelectionMode: () => void;
  toggleSelected: (id: string) => void;
  clearSelection: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      searchInput: "",
      query: "",
      ...filterDefaults,

      preview: null,
      selectionMode: false,
      selectedIds: [],
      searchOpen: false,
      filtersOpen: false,

      setSearchInput: (searchInput) => set({ searchInput }),
      commitSearch: (value) => set({ searchInput: value, query: value.trim() }),
      clearSearch: () => set({ searchInput: "", query: "" }),
      // Searching is a full-context switch; drop the preview so Esc always has a
      // single, predictable target.
      openSearch: () => set({ searchOpen: true, preview: null }),
      closeSearch: () => set({ searchOpen: false }),
      openFilters: () => set({ filtersOpen: true }),
      closeFilters: () => set({ filtersOpen: false }),
      setCategory: (category) => set({ category }),
      setSort: (sort) => set({ sort }),
      setAspect: (aspect) => set({ aspect }),
      setMinWidth: (minWidth) => set({ minWidth }),
      resetFilters: () => set({ ...filterDefaults }),

      openPreview: (wallpaper) => set({ preview: wallpaper }),
      closePreview: () => set({ preview: null }),

      toggleSelectionMode: () =>
        set((state) => ({
          selectionMode: !state.selectionMode,
          selectedIds: [],
        })),
      toggleSelected: (id) =>
        set((state) => {
          const isSelected = state.selectedIds.includes(id);
          return {
            selectedIds: isSelected
              ? state.selectedIds.filter((entry) => entry !== id)
              : [...state.selectedIds, id],
            selectionMode: isSelected
              ? state.selectedIds.length > 1
              : true,
          };
        }),
      clearSelection: () => set({ selectedIds: [], selectionMode: false }),
    }),
    {
      name: "wallflow-filters",
      version: 1,
      // Only the actual filter values survive a restart. Transient UI state
      // (preview, selection, open dialogs, search text, active query) stays
      // session-bound so the app always opens to a fresh random feed.
      partialize: (state) => ({
        category: state.category,
        sort: state.sort,
        aspect: state.aspect,
        minWidth: state.minWidth,
      }),
      merge: (persisted, current) => {
        const saved = { ...(persisted ?? {}) } as Partial<AppState> & {
          purity?: unknown;
        };
        // Purity moved to Settings; drop the stale key from older snapshots.
        delete saved.purity;
        return { ...current, ...saved };
      },
    },
  ),
);
