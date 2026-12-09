import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { CATEGORIES, PROVIDERS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { Purity, SortKey } from "@/types";
import { useAppStore } from "@/stores/use-app-store";
import { Button } from "@/components/ui/button";

const SORTS: Array<{ id: SortKey; label: string }> = [
  { id: "relevance", label: "Relevance" },
  { id: "latest", label: "Latest" },
  { id: "popular", label: "Popular" },
  { id: "random", label: "Surprise me" },
];

const ASPECTS = ["16:9", "21:9", "16:10", "4:3", "9:16", "1:1"];

const RESOLUTIONS: Array<{ value: number | null; label: string }> = [
  { value: null, label: "Any" },
  { value: 1920, label: "1080p+" },
  { value: 2560, label: "1440p+" },
  { value: 3840, label: "4K" },
];

const PURITY_OPTIONS: Array<{ id: Purity; label: string; description: string; dotClass: string }> = [
  { id: "sfw", label: "SFW", description: "Safe for work", dotClass: "bg-mint" },
  { id: "sketchy", label: "Sketchy", description: "Mildly suggestive", dotClass: "bg-amber-400" },
  { id: "nsfw", label: "NSFW", description: "Adult content", dotClass: "bg-red-400" },
];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "h-8 rounded-lg border px-3 text-[12.5px] font-medium transition-all duration-200",
        active
          ? "border-white/20 bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
          : "border-white/[0.06] bg-white/[0.02] text-mist-400 hover:border-white/12 hover:text-mist-200",
      )}
    >
      {children}
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-600">
      {children}
    </p>
  );
}

export function GalleryFilters({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const sort = useAppStore((state) => state.sort);
  const setSort = useAppStore((state) => state.setSort);
  const aspect = useAppStore((state) => state.aspect);
  const setAspect = useAppStore((state) => state.setAspect);
  const minWidth = useAppStore((state) => state.minWidth);
  const setMinWidth = useAppStore((state) => state.setMinWidth);
  const providers = useAppStore((state) => state.providers);
  const toggleProvider = useAppStore((state) => state.toggleProvider);
  const category = useAppStore((state) => state.category);
  const setCategory = useAppStore((state) => state.setCategory);
  const purity = useAppStore((state) => state.purity);
  const togglePurity = useAppStore((state) => state.togglePurity);
  const resetFilters = useAppStore((state) => state.resetFilters);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const activeCount =
    providers.length +
    (aspect ? 1 : 0) +
    (minWidth ? 1 : 0) +
    (category ? 1 : 0) +
    (sort !== "relevance" ? 1 : 0) +
    (purity.length !== 1 || !purity.includes("sfw") ? 1 : 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="glass-strong fixed inset-y-0 right-0 z-[61] flex w-full max-w-[400px] flex-col border-l border-white/10"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <div>
                <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">
                  Refine results
                </h2>
                <p className="mt-0.5 text-[11.5px] text-mist-500">
                  {activeCount === 0
                    ? "Showing everything"
                    : `${activeCount} filter${activeCount > 1 ? "s" : ""} active`}
                </p>
              </div>
              <button
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-mist-400 transition-colors hover:bg-white/[0.07] hover:text-mist-100"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
              <section>
                <SectionLabel>Sort by</SectionLabel>
                <div className="grid grid-cols-2 gap-1.5">
                  {SORTS.map((option) => (
                    <Chip
                      key={option.id}
                      active={sort === option.id}
                      onClick={() => setSort(option.id)}
                    >
                      {option.label}
                    </Chip>
                  ))}
                </div>
              </section>

              <section>
                <SectionLabel>Aspect ratio</SectionLabel>
                <div className="flex flex-wrap gap-1.5">
                  <Chip active={aspect === null} onClick={() => setAspect(null)}>
                    Any
                  </Chip>
                  {ASPECTS.map((value) => (
                    <Chip
                      key={value}
                      active={aspect === value}
                      onClick={() => setAspect(aspect === value ? null : value)}
                    >
                      {value}
                    </Chip>
                  ))}
                </div>
              </section>

              <section>
                <SectionLabel>Minimum resolution</SectionLabel>
                <div className="flex flex-wrap gap-1.5">
                  {RESOLUTIONS.map((option) => (
                    <Chip
                      key={option.label}
                      active={minWidth === option.value}
                      onClick={() => setMinWidth(option.value)}
                    >
                      {option.label}
                    </Chip>
                  ))}
                </div>
              </section>

              <section>
                <SectionLabel>Mood</SectionLabel>
                <div className="flex flex-wrap gap-1.5">
                  <Chip
                    active={category === null}
                    onClick={() => setCategory(null)}
                  >
                    Any
                  </Chip>
                  {CATEGORIES.filter((entry) => entry.id !== "all").map((entry) => (
                    <Chip
                      key={entry.id}
                      active={category === entry.id}
                      onClick={() =>
                        setCategory(category === entry.id ? null : entry.id)
                      }
                    >
                      {entry.label}
                    </Chip>
                  ))}
                </div>
              </section>

              <section>
                <SectionLabel>Purity</SectionLabel>
                <p className="mb-3 text-[10.5px] leading-relaxed text-mist-600">
                  Berlaku untuk Wallhaven. NSFW memerlukan API key yang valid di Settings.
                </p>
                <div className="space-y-1.5">
                  {PURITY_OPTIONS.map((option) => {
                    const active = purity.includes(option.id);
                    return (
                      <button
                        key={option.id}
                        onClick={() => togglePurity(option.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-200",
                          active
                            ? "border-white/15 bg-white/[0.07]"
                            : "border-transparent hover:bg-white/[0.035]",
                        )}
                      >
                        <span
                          className={cn(
                            "h-2.5 w-2.5 shrink-0 rounded-full",
                            option.dotClass,
                            !active && "opacity-30",
                          )}
                        />
                        <span className="flex-1">
                          <span className="block text-[13px] font-medium text-mist-200">
                            {option.label}
                          </span>
                          <span className="block text-[10.5px] text-mist-600">
                            {option.description}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "grid h-4 w-4 place-items-center rounded-[5px] border transition-colors",
                            active
                              ? "border-accent/60 bg-accent/80"
                              : "border-white/15",
                          )}
                        >
                          {active && (
                            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5">
                              <path
                                d="M2.5 6.2 5 8.7l4.5-5"
                                fill="none"
                                stroke="#0a0a0f"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
              <section>
                <SectionLabel>Sources</SectionLabel>
                <div className="space-y-1">
                  {PROVIDERS.map((provider) => {
                    const active = providers.includes(provider.id);
                    return (
                      <button
                        key={provider.id}
                        onClick={() => toggleProvider(provider.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-200",
                          active
                            ? "border-white/15 bg-white/[0.07]"
                            : "border-transparent hover:bg-white/[0.035]",
                        )}
                      >
                        <span
                          className={cn(
                            "h-6 w-6 rounded-full bg-gradient-to-br ring-1 ring-inset ring-white/20",
                            provider.accent,
                          )}
                        />
                        <span className="flex-1">
                          <span className="block text-[13px] font-medium text-mist-200">
                            {provider.name}
                          </span>
                          <span className="block text-[10.5px] text-mist-600">
                            {provider.count} wallpapers
                          </span>
                        </span>
                        <span
                          className={cn(
                            "grid h-4 w-4 place-items-center rounded-[5px] border transition-colors",
                            active
                              ? "border-accent/60 bg-accent/80"
                              : "border-white/15",
                          )}
                        >
                          {active && (
                            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5">
                              <path
                                d="M2.5 6.2 5 8.7l4.5-5"
                                fill="none"
                                stroke="#0a0a0f"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="flex items-center gap-2 border-t border-white/[0.07] px-5 py-4">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={resetFilters}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button variant="primary" className="flex-[2]" onClick={onClose}>
                Show results
              </Button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
