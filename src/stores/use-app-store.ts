import { create } from "zustand";
import type { Purity, SortKey, Wallpaper } from "@/types";

interface AppState {
  searchInput: string;
  query: string;
  category: string | null;
  sort: SortKey;
  aspect: string | null;
  minWidth: number | null;
  purity: Purity[];

  preview: Wallpaper | null;
  selectionMode: boolean;
  selectedIds: string[];
  searchOpen: boolean;

  setSearchInput: (value: string) => void;
  commitSearch: (value: string) => void;
  openSearch: () => void;
  closeSearch: () => void;
  setCategory: (category: string | null) => void;
  setSort: (sort: SortKey) => void;
  setAspect: (aspect: string | null) => void;
  setMinWidth: (width: number | null) => void;
  togglePurity: (purity: Purity) => void;
  resetFilters: () => void;

  openPreview: (wallpaper: Wallpaper) => void;
  closePreview: () => void;

  toggleSelectionMode: () => void;
  toggleSelected: (id: string) => void;
  clearSelection: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  searchInput: "",
  query: "",
  category: null,
  sort: "relevance",
  aspect: null,
  minWidth: null,
  purity: ["sfw"],

  preview: null,
  selectionMode: false,
  selectedIds: [],
  searchOpen: false,

  setSearchInput: (searchInput) => set({ searchInput }),
  commitSearch: (value) => set({ searchInput: value, query: value.trim() }),
  // Searching is a full-context switch; drop the preview so Esc always has a
  // single, predictable target.
  openSearch: () => set({ searchOpen: true, preview: null }),
  closeSearch: () => set({ searchOpen: false }),
  setCategory: (category) => set({ category }),
  setSort: (sort) => set({ sort }),
  setAspect: (aspect) => set({ aspect }),
  setMinWidth: (minWidth) => set({ minWidth }),
  togglePurity: (purity) => {
    const current = get().purity;
    const next = current.includes(purity)
      ? current.filter((p) => p !== purity)
      : [...current, purity];
    // Keep at least one option active.
    set({ purity: next.length > 0 ? next : current });
  },
  resetFilters: () =>
    set({
      category: null,
      aspect: null,
      minWidth: null,
      sort: "relevance",
      purity: ["sfw"],
    }),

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
}));
