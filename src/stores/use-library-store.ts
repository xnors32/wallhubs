import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_WALLPAPERS } from "@/lib/mock-data";
import type { Collection, HistoryEntry, ProviderId, Wallpaper } from "@/types";

interface LibraryState {
  favorites: Wallpaper[];
  collections: Collection[];
  history: HistoryEntry[];
  recentlyViewed: Wallpaper[];

  isFavorite: (id: string) => boolean;
  toggleFavorite: (wallpaper: Wallpaper) => boolean;

  createCollection: (name: string, description?: string) => string;
  updateCollection: (id: string, patch: Partial<Pick<Collection, "name" | "description">>) => void;
  deleteCollection: (id: string) => void;
  addToCollection: (collectionId: string, wallpaper: Wallpaper) => boolean;
  removeFromCollection: (collectionId: string, wallpaperId: string) => void;

  recordSearch: (query: string, providers: ProviderId[]) => void;
  clearHistory: () => void;
  addRecentlyViewed: (wallpaper: Wallpaper) => void;
}

const seedCollections: Collection[] = [
  {
    id: "seed-late-night",
    name: "Late night",
    description: "Low light, deep contrast. For the hours after midnight.",
    cover: [
      MOCK_WALLPAPERS[3].thumbnailUrl,
      MOCK_WALLPAPERS[16].thumbnailUrl,
      MOCK_WALLPAPERS[27].thumbnailUrl,
    ],
    items: [MOCK_WALLPAPERS[3], MOCK_WALLPAPERS[16], MOCK_WALLPAPERS[27]],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 9,
    updatedAt: Date.now() - 1000 * 60 * 60 * 20,
  },
  {
    id: "seed-alpine",
    name: "Alpine air",
    description: "Cold, quiet and very far from the city.",
    cover: [MOCK_WALLPAPERS[9].thumbnailUrl, MOCK_WALLPAPERS[21].thumbnailUrl],
    items: [MOCK_WALLPAPERS[9], MOCK_WALLPAPERS[21]],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
  },
  {
    id: "seed-rotation",
    name: "Desktop rotation",
    description: "The current ultrawide rotation.",
    cover: [MOCK_WALLPAPERS[0].thumbnailUrl, MOCK_WALLPAPERS[12].thumbnailUrl],
    items: [MOCK_WALLPAPERS[0], MOCK_WALLPAPERS[12]],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30,
    updatedAt: Date.now() - 1000 * 60 * 60 * 6,
  },
];

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      favorites: [],
      collections: seedCollections,
      history: [],
      recentlyViewed: [],

      isFavorite: (id) => get().favorites.some((wallpaper) => wallpaper.id === id),

      toggleFavorite: (wallpaper) => {
        const exists = get().favorites.some((entry) => entry.id === wallpaper.id);
        set({
          favorites: exists
            ? get().favorites.filter((entry) => entry.id !== wallpaper.id)
            : [wallpaper, ...get().favorites],
        });
        return !exists;
      },

      createCollection: (name, description = "") => {
        const id = `col-${crypto.randomUUID()}`;
        const now = Date.now();
        set({
          collections: [
            {
              id,
              name,
              description,
              cover: [],
              items: [],
              createdAt: now,
              updatedAt: now,
            },
            ...get().collections,
          ],
        });
        return id;
      },

      updateCollection: (id, patch) =>
        set({
          collections: get().collections.map((collection) =>
            collection.id === id
              ? { ...collection, ...patch, updatedAt: Date.now() }
              : collection,
          ),
        }),

      deleteCollection: (id) =>
        set({
          collections: get().collections.filter((collection) => collection.id !== id),
        }),

      addToCollection: (collectionId, wallpaper) => {
        const collection = get().collections.find((entry) => entry.id === collectionId);
        if (!collection) return false;
        if (collection.items.some((item) => item.id === wallpaper.id)) return false;

        const items = [wallpaper, ...collection.items];
        set({
          collections: get().collections.map((entry) =>
            entry.id === collectionId
              ? {
                  ...entry,
                  items,
                  cover: items.slice(0, 3).map((item) => item.thumbnailUrl),
                  updatedAt: Date.now(),
                }
              : entry,
          ),
        });
        return true;
      },

      removeFromCollection: (collectionId, wallpaperId) =>
        set({
          collections: get().collections.map((collection) => {
            if (collection.id !== collectionId) return collection;
            const items = collection.items.filter((item) => item.id !== wallpaperId);
            return {
              ...collection,
              items,
              cover: items.slice(0, 3).map((item) => item.thumbnailUrl),
              updatedAt: Date.now(),
            };
          }),
        }),

      recordSearch: (query, providers) => {
        const trimmed = query.trim();
        if (!trimmed) return;
        const next: HistoryEntry = {
          id: crypto.randomUUID(),
          query: trimmed,
          providers,
          searchedAt: Date.now(),
        };
        set({
          history: [
            next,
            ...get().history.filter(
              (entry) => entry.query.toLowerCase() !== trimmed.toLowerCase(),
            ),
          ].slice(0, 24),
        });
      },

      clearHistory: () => set({ history: [] }),

      addRecentlyViewed: (wallpaper) =>
        set({
          recentlyViewed: [
            wallpaper,
            ...get().recentlyViewed.filter((entry) => entry.id !== wallpaper.id),
          ].slice(0, 12),
        }),
    }),
    {
      name: "wallflow-library",
      version: 1,
    },
  ),
);
