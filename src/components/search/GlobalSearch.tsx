import { useEffect, useRef, useState } from "react";
import { Clock3, Search, SlidersHorizontal, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { useLibraryStore } from "@/stores/use-library-store";
import { Button } from "@/components/ui/button";

interface GlobalSearchProps {
  onOpenFilters?: () => void;
  className?: string;
}

export function GlobalSearch({ onOpenFilters, className }: GlobalSearchProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  const searchInput = useAppStore((state) => state.searchInput);
  const setSearchInput = useAppStore((state) => state.setSearchInput);
  const commitSearch = useAppStore((state) => state.commitSearch);
  const focusRequest = useAppStore((state) => state.searchFocusRequest);
  const providers = useAppStore((state) => state.providers);
  const history = useLibraryStore((state) => state.history);
  const recordSearch = useLibraryStore((state) => state.recordSearch);

  useEffect(() => {
    if (focusRequest === 0) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [focusRequest]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      commitSearch(searchInput);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [searchInput, commitSearch]);

  const submit = (value: string) => {
    commitSearch(value);
    recordSearch(value, providers);
    setFocused(false);
    inputRef.current?.blur();
    window.setTimeout(() => {
      document
        .getElementById("results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const showHistory =
    focused && searchInput.trim().length === 0 && history.length > 0;

  return (
    <div className={cn("relative", className)}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(searchInput);
        }}
        className={cn(
          "group relative flex h-[58px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.045] pl-4 pr-2 sm:h-16 sm:pl-5",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_60px_-32px_rgba(0,0,0,0.9)] backdrop-blur-2xl",
          "transition-all duration-300",
          "focus-within:border-accent/35 focus-within:bg-white/[0.06]",
          "focus-within:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_0_1px_rgba(151,167,255,0.18),0_34px_80px_-34px_rgba(110,130,255,0.35)]",
        )}
      >
        <Search
          className="h-[19px] w-[19px] shrink-0 text-mist-500 transition-colors group-focus-within:text-accent"
          strokeWidth={1.9}
        />

        <input
          ref={inputRef}
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 120)}
          placeholder="Search wallpapers, artists, moods…"
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] tracking-[-0.01em] text-mist-100 placeholder:text-mist-600 focus:outline-none sm:text-base"
          aria-label="Search wallpapers"
        />

        {searchInput.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              commitSearch("");
              inputRef.current?.focus();
            }}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.06] hover:text-mist-200"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {onOpenFilters && (
          <button
            type="button"
            onClick={onOpenFilters}
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 text-[12px] font-medium text-mist-400 transition-colors hover:border-white/15 hover:text-mist-100 sm:flex"
          >
            <SlidersHorizontal className="h-[15px] w-[15px]" strokeWidth={1.8} />
            Filters
          </button>
        )}

        <Button
          type="submit"
          variant="primary"
          className="h-10 shrink-0 rounded-xl px-4 sm:h-11 sm:px-5"
        >
          <span className="hidden sm:inline">Search</span>
          <Search className="h-4 w-4 sm:hidden" />
        </Button>
      </form>

      {showHistory && (
        <div className="absolute inset-x-0 top-[calc(100%+10px)] z-30 overflow-hidden rounded-2xl border border-white/10 bg-ink-850/95 p-1.5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl">
          <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-600">
            Recent searches
          </p>
          {history.slice(0, 5).map((entry) => (
            <button
              key={entry.id}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setSearchInput(entry.query);
                submit(entry.query);
                navigate("/");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-mist-100"
            >
              <Clock3 className="h-4 w-4 text-mist-600" strokeWidth={1.7} />
              <span className="flex-1 truncate">{entry.query}</span>
              <span className="text-[11px] text-mist-600">
                {entry.providers.length === 0
                  ? "all sources"
                  : `${entry.providers.length} source${entry.providers.length > 1 ? "s" : ""}`}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
