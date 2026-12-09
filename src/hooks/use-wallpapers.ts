import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useShallow } from "zustand/react/shallow";
import { getFeaturedWallpapers, searchWallpapers } from "@/services/api";
import { useAppStore } from "@/stores/use-app-store";

export function useWallpaperSearch() {
  const filters = useAppStore(
    useShallow((state) => ({
      query: state.query,
      providers: state.providers,
      category: state.category,
      sort: state.sort,
      aspect: state.aspect,
      minWidth: state.minWidth,
    })),
  );

  return useInfiniteQuery({
    queryKey: ["wallpapers", filters],
    queryFn: ({ pageParam }) =>
      searchWallpapers({
        ...filters,
        page: pageParam,
        perPage: 24,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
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
