import { useMemo, useState } from "react";
import { ArrowRight, Check, SlidersHorizontal, Sparkles, SquareCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { CATEGORIES, PROVIDERS, TRENDING_SEARCHES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useWallpaperSearch } from "@/hooks/use-wallpapers";
import { useAppStore } from "@/stores/use-app-store";
import { useLibraryStore } from "@/stores/use-library-store";
import { PageShell } from "@/components/layout/PageShell";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { FeaturedBento } from "@/components/discover/FeaturedBento";
import { WallpaperGallery } from "@/components/gallery/WallpaperGallery";
import { GalleryFilters } from "@/components/gallery/GalleryFilters";
import { Button } from "@/components/ui/button";

export function Discover() {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = useAppStore((state) => state.query);
  const providers = useAppStore((state) => state.providers);
  const category = useAppStore((state) => state.category);
  const setCategory = useAppStore((state) => state.setCategory);
  const toggleProvider = useAppStore((state) => state.toggleProvider);
  const setProviders = useAppStore((state) => state.setProviders);
  const aspect = useAppStore((state) => state.aspect);
  const minWidth = useAppStore((state) => state.minWidth);
  const sort = useAppStore((state) => state.sort);
  const selectionMode = useAppStore((state) => state.selectionMode);
  const toggleSelectionMode = useAppStore((state) => state.toggleSelectionMode);
  const commitSearch = useAppStore((state) => state.commitSearch);
  const recordSearch = useLibraryStore((state) => state.recordSearch);

  const { data } = useWallpaperSearch();
  const total = data?.pages[0]?.total ?? 0;

  const isFiltering = Boolean(
    query || providers.length || category || aspect || minWidth || sort !== "relevance",
  );

  const activeFilters = useMemo(
    () =>
      providers.length +
      (category ? 1 : 0) +
      (aspect ? 1 : 0) +
      (minWidth ? 1 : 0) +
      (sort !== "relevance" ? 1 : 0),
    [providers.length, category, aspect, minWidth, sort],
  );

  const categoryLabel =
    CATEGORIES.find((entry) => entry.id === category)?.label ?? "Everything";

  return (
    <>
      <PageShell>
        {/* Hero */}
        <section className="relative">
          <div className="pointer-events-none absolute -left-24 -top-20 h-72 w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(125,140,255,0.16),transparent)] blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
              </span>
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-mist-500">
                Five sources, one quiet place
              </span>
            </div>

            <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.6rem,6.4vw,5rem)] font-semibold leading-[0.94] tracking-[-0.05em] text-mist-100">
              Wallpapers worth
              <br />
              <span className="text-gradient">keeping.</span>
            </h1>

            <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-mist-400 sm:text-[15px]">
              Search Wallhaven, Unsplash, Pexels, Pixabay and DeviantArt at once.
              Preview in full resolution, then keep only what you love.
            </p>

            <GlobalSearch
              className="mt-8 max-w-2xl"
              onOpenFilters={() => setFiltersOpen(true)}
            />

            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[11.5px] text-mist-600">
              <span className="uppercase tracking-[0.16em] text-[9.5px] font-semibold text-mist-600">
                Try
              </span>
              {TRENDING_SEARCHES.slice(0, 5).map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    commitSearch(term);
                    recordSearch(term, providers);
                  }}
                  className="rounded-full border border-white/[0.06] bg-white/[0.025] px-2.5 py-1 text-mist-400 transition-colors hover:border-white/15 hover:bg-white/[0.06] hover:text-mist-200"
                >
                  {term}
                </button>
              ))}
            </div>

            {/* provider chips */}
            <div className="mt-7 flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setProviders([])}
                className={cn(
                  "h-8 rounded-full border px-3.5 text-[12px] font-medium transition-all duration-200",
                  providers.length === 0
                    ? "border-white/20 bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                    : "border-white/[0.07] bg-white/[0.025] text-mist-400 hover:border-white/15 hover:text-mist-200",
                )}
              >
                All sources
              </button>
              {PROVIDERS.map((provider) => {
                const active = providers.includes(provider.id);
                return (
                  <button
                    key={provider.id}
                    onClick={() => toggleProvider(provider.id)}
                    className={cn(
                      "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-all duration-200",
                      active
                        ? "border-white/20 bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                        : "border-white/[0.07] bg-white/[0.025] text-mist-400 hover:border-white/15 hover:text-mist-200",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full bg-gradient-to-br",
                        provider.accent,
                      )}
                    />
                    {provider.name}
                  </button>
                );
              })}
            </div>

            {/* categories */}
            <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map((entry) => {
                const active =
                  entry.id === "all" ? category === null : category === entry.id;
                return (
                  <button
                    key={entry.id}
                    onClick={() => setCategory(entry.id === "all" ? null : entry.id)}
                    className={cn(
                      "h-8 shrink-0 rounded-full px-3.5 text-[12px] font-medium transition-all duration-200",
                      active
                        ? "bg-mist-100 text-ink-950 shadow-[0_8px_24px_-10px_rgba(255,255,255,0.4)]"
                        : "text-mist-400 hover:bg-white/[0.05] hover:text-mist-200",
                    )}
                  >
                    {entry.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured */}
        {!isFiltering && (
          <section className="mt-14 sm:mt-16">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-sand" strokeWidth={2} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-500">
                    Editor's cut
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-[22px] font-semibold tracking-[-0.03em] text-mist-100">
                  Featured this week
                </h2>
              </div>
              <Link
                to="/explore"
                className="group flex items-center gap-1.5 text-[12px] text-mist-400 transition-colors hover:text-mist-100"
              >
                Browse sources
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <FeaturedBento />
          </section>
        )}

        {/* Gallery */}
        <section
          id="results"
          className={cn("scroll-mt-28", isFiltering ? "mt-10" : "mt-14 sm:mt-16")}
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-600">
                {query
                  ? "Search results"
                  : category
                    ? "Mood"
                    : "Curated stream"}
              </p>
              <h2 className="mt-1.5 flex items-center gap-2 font-display text-[22px] font-semibold tracking-[-0.03em] text-mist-100">
                {query ? `“${query}”` : category ? categoryLabel : "Trending now"}
                {isFiltering && (
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10.5px] font-medium tracking-normal text-mist-400">
                    {total}
                  </span>
                )}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant={selectionMode ? "primary" : "secondary"}
                className="h-9 rounded-xl"
                onClick={toggleSelectionMode}
              >
                {selectionMode ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <SquareCheck className="h-3.5 w-3.5" />
                )}
                {selectionMode ? "Done" : "Select"}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="h-9 rounded-xl"
                onClick={() => setFiltersOpen(true)}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {activeFilters > 0 && (
                  <span className="ml-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent/25 px-1 text-[9.5px] font-semibold text-accent-strong">
                    {activeFilters}
                  </span>
                )}
              </Button>
            </div>
          </div>

          <WallpaperGallery />
        </section>
      </PageShell>

      <GalleryFilters open={filtersOpen} onClose={() => setFiltersOpen(false)} />
    </>
  );
}
