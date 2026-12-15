import { ArrowRight, Loader2, Sparkles, X } from "lucide-react";
import { Link } from "react-router-dom";
import { CATEGORIES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useWallpaperSearch } from "@/hooks/use-wallpapers";
import { useAppStore } from "@/stores/use-app-store";
import { PageShell } from "@/components/layout/PageShell";
import { FeaturedBento } from "@/components/discover/FeaturedBento";
import { WallpaperGallery } from "@/components/gallery/WallpaperGallery";

export function Discover() {
  const query = useAppStore((state) => state.query);
  const category = useAppStore((state) => state.category);
  const setCategory = useAppStore((state) => state.setCategory);
  const aspect = useAppStore((state) => state.aspect);
  const minWidth = useAppStore((state) => state.minWidth);
  const sort = useAppStore((state) => state.sort);
  const clearSearch = useAppStore((state) => state.clearSearch);
  const resetFilters = useAppStore((state) => state.resetFilters);

  const { data, isFetching, isPlaceholderData } = useWallpaperSearch();
  const total = data?.pages[0]?.total ?? 0;

  const browsingRandom =
    !query && (sort === "relevance" || sort === "random");

  const isFiltering = Boolean(
    query ||
      category ||
      aspect ||
      minWidth ||
      sort !== "relevance",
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
                One archive, zero noise
              </span>
            </div>

            <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.6rem,6.4vw,5rem)] font-semibold leading-[0.94] tracking-[-0.05em] text-mist-100">
              Wallpapers worth
              <br />
              <span className="text-gradient">keeping.</span>
            </h1>

            <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-mist-400 sm:text-[15px]">
              Browse the entire Wallhaven archive in one quiet gallery. Preview
              every piece in full resolution, then keep only what you love.
            </p>

            {/* source badge */}
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <Link
                to="/explore"
                className="group flex h-8 items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.06] px-3.5 text-[12px] font-medium text-mist-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:border-white/20 hover:bg-white/[0.1] hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#8b9cff] via-[#a78bfa] to-[#5eead4]" />
                Wallhaven
                <ArrowRight className="h-3 w-3 text-mist-500 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-300" />
              </Link>
              <span className="text-[11.5px] text-mist-600">
                1.2M+ community-curated pieces · the only source
              </span>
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

            {/* active query pill — tap × to clear and return to random feed */}
            {query && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.08] pl-3 pr-1.5 py-1">
                  <span className="text-[12px] text-mist-200">
                    <span className="text-mist-500">Search: </span>
                    <span className="font-medium text-mist-100">"{query}"</span>
                  </span>
                  <button
                    onClick={() => {
                      clearSearch();
                      resetFilters();
                    }}
                    className="grid h-5 w-5 place-items-center rounded-full text-mist-400 transition-colors hover:bg-white/[0.1] hover:text-mist-100"
                    aria-label="Clear search"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <span className="text-[11px] text-mist-600">
                  Tap × to return to random feed
                </span>
              </div>
            )}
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
                Browse the archive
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
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-600">
                {query
                  ? "Search results"
                  : category
                    ? "Mood"
                    : browsingRandom
                      ? "Shuffled stream"
                      : "Curated stream"}
                {isFetching && (
                  <span className="flex items-center gap-1 normal-case tracking-normal text-mist-500">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {isPlaceholderData ? "Refining…" : "Updating…"}
                  </span>
                )}
              </p>
              <h2 className="mt-1.5 flex items-center gap-2 font-display text-[22px] font-semibold tracking-[-0.03em] text-mist-100">
                {query
                  ? `“${query}”`
                  : category
                    ? categoryLabel
                    : browsingRandom
                      ? "Random picks"
                      : "Trending now"}
                {isFiltering && (
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10.5px] font-medium tracking-normal text-mist-400">
                    {total}
                  </span>
                )}
              </h2>
            </div>
          </div>

          <WallpaperGallery />
        </section>
      </PageShell>
    </>
  );
}

