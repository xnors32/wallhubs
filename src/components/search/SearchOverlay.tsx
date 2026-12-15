import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Clock3,
  CornerDownLeft,
  FolderHeart,
  Heart,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES, TRENDING_SEARCHES } from "@/lib/mock-data";
import { formatResolution } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { useLibraryStore } from "@/stores/use-library-store";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-600">
      {children}
    </p>
  );
}

export function SearchOverlay() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const open = useAppStore((state) => state.searchOpen);
  const closeSearch = useAppStore((state) => state.closeSearch);
  const searchInput = useAppStore((state) => state.searchInput);
  const commitSearch = useAppStore((state) => state.commitSearch);
  const clearSearch = useAppStore((state) => state.clearSearch);
  const setCategory = useAppStore((state) => state.setCategory);
  const openPreview = useAppStore((state) => state.openPreview);
  const [value, setValue] = useState("");

  const history = useLibraryStore((state) => state.history);
  const favorites = useLibraryStore((state) => state.favorites);
  const collections = useLibraryStore((state) => state.collections);
  const recordSearch = useLibraryStore((state) => state.recordSearch);

  const term = value.trim().toLowerCase();

  const favoriteMatches = useMemo(() => {
    if (!term) return [];
    return favorites
      .filter((wallpaper) =>
        [wallpaper.title, wallpaper.authorName, ...wallpaper.tags]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 4);
  }, [favorites, term]);

  const collectionMatches = useMemo(() => {
    if (!term) return [];
    return collections
      .filter((collection) =>
        [collection.name, collection.description]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 3);
  }, [collections, term]);

  useEffect(() => {
    if (!open) return;
    setValue(searchInput);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 40);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, closeSearch]);

  const goToResults = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    commitSearch(trimmed);
    recordSearch(trimmed, ["wallhaven"]);
    closeSearch();
    navigate("/");
    window.setTimeout(() => {
      document
        .getElementById("results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 90);
  };

  const browseCategory = (categoryId: string) => {
    commitSearch("");
    setCategory(categoryId === "all" ? null : categoryId);
    closeSearch();
    navigate("/");
    window.setTimeout(() => {
      document
        .getElementById("results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 90);
  };

  const hasLibraryMatches =
    favoriteMatches.length > 0 || collectionMatches.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[90] flex items-start justify-center px-3 pt-[9vh] sm:pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xl"
            onClick={closeSearch}
          />

          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong relative z-10 w-full max-w-[680px] overflow-hidden rounded-[26px] border border-white/[0.12] shadow-[0_50px_140px_-40px_rgba(0,0,0,1)]"
          >
            <form
              onSubmit={(event) => {
                event.preventDefault();
                goToResults(value);
              }}
              className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-5"
            >
              <Search
                className="h-[19px] w-[19px] shrink-0 text-accent"
                strokeWidth={2}
              />
              <input
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Search Wallhaven — moods, artists, resolutions…"
                aria-label="Search Wallhaven"
                className="h-8 min-w-0 flex-1 bg-transparent text-[15px] tracking-[-0.01em] text-mist-100 placeholder:text-mist-600 focus:outline-none"
              />
              {value.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setValue("");
                    clearSearch();
                    inputRef.current?.focus();
                  }}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.07] hover:text-mist-200"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <span className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-medium text-mist-500 sm:flex">
                Esc
              </span>
              <button
                type="submit"
                aria-label="Search"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-ink-950 transition-colors hover:bg-mist-100"
              >
                <CornerDownLeft className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </form>

            <div className="max-h-[min(64vh,560px)] overflow-y-auto px-2 pb-3">
              {term && (
                <div className="px-3 pt-3">
                  <button
                    onClick={() => goToResults(value)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-accent/20 bg-accent/[0.08] px-3 py-2.5 text-left transition-colors hover:border-accent/35 hover:bg-accent/[0.12]"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/25 bg-accent/15 text-accent">
                      <Search className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-mist-100">
                        Search Wallhaven for “{value.trim()}”
                      </span>
                      <span className="block text-[10.5px] text-mist-500">
                        Full-res results, filters and previews
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-accent/70 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              )}

              {hasLibraryMatches && (
                <section>
                  <SectionLabel>In your library</SectionLabel>
                  {collectionMatches.map((collection) => (
                    <button
                      key={collection.id}
                      onClick={() => {
                        closeSearch();
                        navigate("/collections");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/[0.05]"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-mist-300">
                        <FolderHeart className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] text-mist-200">
                          {collection.name}
                        </span>
                        <span className="block text-[10.5px] text-mist-600">
                          Collection · {collection.items.length} pieces
                        </span>
                      </span>
                    </button>
                  ))}
                  {favoriteMatches.map((wallpaper) => (
                    <button
                      key={wallpaper.id}
                      onClick={() => {
                        closeSearch();
                        openPreview(wallpaper);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/[0.05]"
                    >
                      <img
                        src={wallpaper.thumbnailUrl}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] text-mist-200">
                          {wallpaper.title}
                        </span>
                        <span className="block text-[10.5px] text-mist-600">
                          Favorite · {formatResolution(wallpaper.width, wallpaper.height)}
                        </span>
                      </span>
                      <Heart className="h-3.5 w-3.5 text-rose" fill="currentColor" />
                    </button>
                  ))}
                </section>
              )}

              {!term && history.length > 0 && (
                <section>
                  <SectionLabel>Recent searches</SectionLabel>
                  {history.slice(0, 5).map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => goToResults(entry.query)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/[0.05]"
                    >
                      <Clock3 className="h-4 w-4 shrink-0 text-mist-600" strokeWidth={1.7} />
                      <span className="flex-1 truncate text-[13px] text-mist-300">
                        {entry.query}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-mist-700" />
                    </button>
                  ))}
                </section>
              )}

              {!term && (
                <section>
                  <SectionLabel>Trending on Wallhaven</SectionLabel>
                  <div className="flex flex-wrap gap-1.5 px-3 pt-1">
                    {TRENDING_SEARCHES.map((trend) => (
                      <button
                        key={trend}
                        onClick={() => {
                          setValue(trend);
                          goToResults(trend);
                        }}
                        className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 text-[12px] text-mist-400 transition-all duration-200 hover:border-white/15 hover:bg-white/[0.06] hover:text-mist-100"
                      >
                        <TrendingUp className="h-3 w-3 text-accent/70" />
                        {trend}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <SectionLabel>Jump to a mood</SectionLabel>
                <div className="grid grid-cols-2 gap-1 px-1 sm:grid-cols-3">
                  {CATEGORIES.filter((entry) => entry.id !== "all").map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => browseCategory(entry.id)}
                      className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-mist-100"
                    >
                      <span>{entry.label}</span>
                      <ArrowRight className="h-3 w-3 text-mist-700" />
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2.5 text-[10.5px] text-mist-600">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-sand" />
                Wallhaven is the only source
              </span>
              <span className="hidden items-center gap-2 sm:flex">
                <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-sans text-[9.5px] text-mist-500">
                  ↵
                </kbd>
                to search
                <span className="h-3 w-px bg-white/10" />
                <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-sans text-[9.5px] text-mist-500">
                  Esc
                </kbd>
                to close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
