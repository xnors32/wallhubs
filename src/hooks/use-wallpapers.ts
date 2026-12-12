import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { useShallow } from "zustand/react/shallow";
import { getFeaturedWallpapers, searchWallpapers } from "@/services/api";
import { useAppStore } from "@/stores/use-app-store";
import { useSettingsStore } from "@/stores/use-settings-store";
import type { SortKey } from "@/types";

/**
 * Wallhaven's random sort reshuffles on every page unless it receives a seed.
 * One seed per app session keeps infinite scrolling stable (no repeats) while
 * still giving a fresh shuffle on the next launch.
 */
const RANDOM_SEED = (() => {
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
      "",
    );
  }
  return Math.random().toString(36).slice(2, 14);
})();

export function useWallpaperSearch() {
  const filters = useAppStore(
    useShallow((state) => ({
      query: state.query,
      category: state.category,
      sort: state.sort,
      aspect: state.aspect,
      minWidth: state.minWidth,
    })),
  );
  const purity = useSettingsStore((state) => state.settings.purity);
  const apiKey = useSettingsStore((state) => state.settings.wallhavenApiKey);

  // "Relevance" without a search term returns an empty Wallhaven page, so the
  // default browse feed is shuffled instead. Explicit sorts are left alone.
  const browsing = filters.query.trim().length === 0;
  const sort: SortKey =
    browsing && filters.sort === "relevance" ? "random" : filters.sort;
  const seed = sort === "random" ? RANDOM_SEED : undefined;

  return useInfiniteQuery({
    queryKey: ["wallpapers", { ...filters, sort, purity, seed }, apiKey],
    queryFn: ({ pageParam }) =>
      searchWallpapers({
        ...filters,
        sort,
        purity,
        seed,
        providers: ["wallhaven"],
        apiKey: apiKey || undefined,
        page: pageParam,
        perPage: 24,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    // Keep the current grid on screen while the next filter set loads, so
    // refining feels like a transition instead of a blank flash.
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
}

export function useFeaturedWallpapers() {
  return useQuery({
    queryKey: ["featured"],
    queryFn: getFeaturedWallpapers,
    staleTime: 1000 * 60 * 10,
  });
}
