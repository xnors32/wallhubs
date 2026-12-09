import { create } from "zustand";
import type { ProviderId, Purity, SortKey, Wallpaper } from "@/types";

interface AppState {
  searchInput: string;
  query: string;
  providers: ProviderId[];
  category: string | null;
  sort: SortKey;
  aspect: string | null;
  minWidth: number | null;
  purity: Purity[];

  preview: Wallpaper | null;
  selectionMode: boolean;
  selectedIds: string[];
  searchFocusRequest: number;

  setSearchInput: (value: string) => void;
  commitSearch: (value: string) => void;
  requestSearchFocus: () => void;
  toggleProvider: (provider: ProviderId) => void;
  setProviders: (providers: ProviderId[]) => void;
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
  providers: [],
  category: null,
  sort: "relevance",
  aspect: null,
  minWidth: null,
  purity: ["sfw"],

  preview: null,
  selectionMode: false,
  selectedIds: [],
  searchFocusRequest: 0,

  setSearchInput: (searchInput) => set({ searchInput }),
  commitSearch: (value) => set({ searchInput: value, query: value.trim() }),
  requestSearchFocus: () =>
    set({ searchFocusRequest: get().searchFocusRequest + 1 }),
  toggleProvider: (provider) => {
    const current = get().providers;
    set({
      providers: current.includes(provider)
        ? current.filter((id) => id !== provider)
        : [...current, provider],
    });
  },
  setProviders: (providers) => set({ providers }),
  setCategory: (category) => set({ category }),
  setSort: (sort) => set({ sort }),
  setAspect: (aspect) => set({ aspect }),
  setMinWidth: (minWidth) => set({ minWidth }),
  togglePurity: (purity) => {
    const current = get().purity;
    const next = current.includes(purity)
      ? current.filter((p) => p !== purity)
      : [...current, purity];
    // Pastikan minimal satu opsi aktif
    set({ purity: next.length > 0 ? next : current });
  },
  resetFilters: () =>
    set({
      providers: [],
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
