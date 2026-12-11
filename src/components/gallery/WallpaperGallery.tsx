import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  Heart,
  Loader2,
  RotateCcw,
  SearchX,
  Shuffle,
  X,
} from "lucide-react";
import { useWallpaperSearch } from "@/hooks/use-wallpapers";
import type { Wallpaper } from "@/types";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { useDownloadStore } from "@/stores/use-download-store";
import { useLibraryStore } from "@/stores/use-library-store";
import { useToastStore } from "@/stores/use-toast-store";
import { Button } from "@/components/ui/button";
import { MasonryGrid } from "./MasonryGrid";

const SKELETON_HEIGHTS = [320, 240, 380, 280, 220, 340, 260, 400, 300, 240, 360, 280];

function GallerySkeleton() {
  return (
    <div className="columns-2 gap-3.5 sm:gap-4 md:columns-3 xl:columns-4 2xl:columns-5">
      {SKELETON_HEIGHTS.map((height, index) => (
        <div
          key={index}
          className="mb-3.5 break-inside-avoid overflow-hidden rounded-2xl border border-white/[0.05] bg-white/[0.02] sm:mb-4"
          style={{ height }}
        >
          <div className="h-full w-full shimmer" />
        </div>
      ))}
    </div>
  );
}

function SelectionBar({ wallpapers }: { wallpapers: Wallpaper[] }) {
  const selectedIds = useAppStore((state) => state.selectedIds);
  const clearSelection = useAppStore((state) => state.clearSelection);
  const startDownload = useDownloadStore((state) => state.startDownload);
  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);
  const favorites = useLibraryStore((state) => state.favorites);
  const push = useToastStore((state) => state.push);
  const selectedWallpapers = wallpapers.filter((wallpaper) =>
    selectedIds.includes(wallpaper.id),
  );

  if (selectedIds.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.97 }}
      className="glass-strong fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-2xl px-2.5 py-2 md:bottom-6"
    >
      <span className="rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-[12px] font-medium text-mist-200">
        {selectedIds.length} selected
      </span>
      <Button
        size="sm"
        variant="secondary"
        className="h-8"
        onClick={() => {
          selectedWallpapers.forEach((wallpaper) => startDownload(wallpaper));
          clearSelection();
        }}
      >
        <Download className="h-3.5 w-3.5" />
        Download
      </Button>
      <Button
        size="sm"
        variant="secondary"
        className="h-8"
        onClick={() => {
          let added = 0;
          selectedWallpapers.forEach((wallpaper) => {
            if (!favorites.some((entry) => entry.id === wallpaper.id)) {
              toggleFavorite(wallpaper);
              added += 1;
            }
          });
          push({
            title: added > 0 ? `Saved ${added} to favorites` : "Already saved",
          });
        }}
      >
        <Heart className="h-3.5 w-3.5" />
        Favorite
      </Button>
      <button
        onClick={clearSelection}
        className="grid h-8 w-8 place-items-center rounded-lg text-mist-400 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
        aria-label="Clear selection"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export function WallpaperGallery() {
  const {
    data,
    isLoading,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useWallpaperSearch();
  const selectedIds = useAppStore((state) => state.selectedIds);
  const resetFilters = useAppStore((state) => state.resetFilters);
  const setSearchInput = useAppStore((state) => state.setSearchInput);
  const commitSearch = useAppStore((state) => state.commitSearch);
  const query = useAppStore((state) => state.query);
  const sort = useAppStore((state) => state.sort);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const randomFeed = sort === "random" || (!query && sort === "relevance");

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: "700px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const wallpapers = data?.pages.flatMap((page) => page.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;
  const refining = isFetching && !isFetchingNextPage && wallpapers.length > 0;

  if (isLoading) return <GallerySkeleton />;

  if (isError) {
    return (
      <div className="surface-card flex flex-col items-center rounded-3xl px-6 py-20 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-rose/20 bg-rose/10 text-rose">
          <SearchX className="h-6 w-6" />
        </div>
        <h3 className="mt-5 font-display text-lg font-medium">
          Wallhaven didn't answer
        </h3>
        <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-mist-500">
          The archive request failed before returning results. Check your
          connection or API key, then try again.
        </p>
        <Button className="mt-5" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (wallpapers.length === 0) {
    return (
      <div className="surface-card relative flex flex-col items-center overflow-hidden rounded-3xl px-6 py-24 text-center">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(151,167,255,0.12),transparent_70%)]" />
        <div className="relative grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-mist-400">
          <SearchX className="h-6 w-6" />
        </div>
        <h3 className="relative mt-5 font-display text-lg font-medium">
          {query ? `Nothing for “${query}”` : "No wallpapers in this cut"}
        </h3>
        <p className="relative mt-1.5 max-w-sm text-[13px] leading-relaxed text-mist-500">
          Try a different mood, ratio or resolution — or clear the filters.
        </p>
        <div className="relative mt-5 flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setSearchInput("");
              commitSearch("");
              resetFilters();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear everything
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {refining && (
        <div className="mb-3 h-0.5 overflow-hidden rounded-full bg-white/[0.05]">
          <motion.div
            className="h-full w-1/3 rounded-full bg-accent/70"
            animate={{ x: ["-120%", "420%"] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      )}

      <div
        aria-busy={refining}
        className={cn(
          "transition-opacity duration-300",
          refining && "opacity-70",
        )}
      >
        <MasonryGrid wallpapers={wallpapers} />
      </div>

      <div ref={sentinelRef} className="flex h-16 items-center justify-center">
        {isFetchingNextPage && (
          <span className="flex items-center gap-2 text-[12px] text-mist-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Pulling more wallpapers…
          </span>
        )}
        {!hasNextPage && wallpapers.length > 0 && (
          randomFeed ? (
            <button
              onClick={() => refetch()}
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-mist-600 transition-colors hover:text-mist-300"
            >
              <Shuffle className="h-3 w-3" />
              {wallpapers.length} shuffled picks · shuffle again
            </button>
          ) : (
            <span className="text-[11px] uppercase tracking-[0.18em] text-mist-600">
              End of the wall · {total} pieces
            </span>
          )
        )}
      </div>

      <AnimatePresence>
        {selectedIds.length > 0 && <SelectionBar wallpapers={wallpapers} />}
      </AnimatePresence>
    </div>
  );
}
