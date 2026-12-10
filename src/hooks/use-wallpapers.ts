import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { useShallow } from "zustand/react/shallow";
import { getFeaturedWallpapers, searchWallpapers } from "@/services/api";
import { useAppStore } from "@/stores/use-app-store";
import { useSettingsStore } from "@/stores/use-settings-store";

export function useWallpaperSearch() {
  const filters = useAppStore(
    useShallow((state) => ({
      query: state.query,
      category: state.category,
      sort: state.sort,
      aspect: state.aspect,
      minWidth: state.minWidth,
      purity: state.purity,
    })),
  );
  const apiKey = useSettingsStore((state) => state.settings.wallhavenApiKey);

  return useInfiniteQuery({
    queryKey: ["wallpapers", filters, apiKey],
    queryFn: ({ pageParam }) =>
      searchWallpapers({
        ...filters,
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
