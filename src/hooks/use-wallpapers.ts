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

  return useInfiniteQuery({
    queryKey: ["wallpapers", { ...filters, sort, purity }, apiKey],
    queryFn: ({ pageParam }) =>
      searchWallpapers({
        ...filters,
        sort,
        purity,
        providers: ["wallhaven"],
        apiKey: apiKey || undefined,
        page: pageParam,
        perPage: 24,
      }),
    initialPageParam: 1,
    // Wallhaven's random sorting returns a new shuffle for every page, which
    // would repeat wallpapers while scrolling. Keep the feed to one batch.
    getNextPageParam: (lastPage) =>
      sort === "random" || !lastPage.hasMore ? undefined : lastPage.page + 1,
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
