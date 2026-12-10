import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Flame,
  Maximize2,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES, MOCK_WALLPAPERS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { SortKey } from "@/types";
import { useAppStore } from "@/stores/use-app-store";
import { PageShell } from "@/components/layout/PageShell";

const CUTS: Array<{
  id: string;
  label: string;
  description: string;
  icon: typeof Flame;
  sort?: SortKey;
  aspect?: string;
  seed: string;
}> = [
  {
    id: "top",
    label: "Top rated",
    description: "The all-time favourites",
    icon: Flame,
    sort: "popular",
    seed: "cut-top",
  },
  {
    id: "fresh",
    label: "Fresh arrivals",
    description: "Newest uploads first",
    icon: Clock3,
    sort: "latest",
    seed: "cut-fresh",
  },
  {
    id: "ultrawide",
    label: "Ultrawide",
    description: "21:9 and wider",
    icon: Maximize2,
    aspect: "21:9",
    seed: "cut-ultrawide",
  },
  {
    id: "random",
    label: "Surprise me",
    description: "A random reshuffle",
    icon: Shuffle,
    sort: "random",
    seed: "cut-random",
  },
];

export function Explore() {
  const navigate = useNavigate();
  const commitSearch = useAppStore((state) => state.commitSearch);
  const resetFilters = useAppStore((state) => state.resetFilters);
  const setCategory = useAppStore((state) => state.setCategory);
  const setSort = useAppStore((state) => state.setSort);
  const setAspect = useAppStore((state) => state.setAspect);

  const browseAll = () => {
    commitSearch("");
    resetFilters();
    navigate("/");
  };

  const browseCategory = (categoryId: string) => {
    commitSearch("");
    resetFilters();
    setCategory(categoryId === "all" ? null : categoryId);
    navigate("/");
  };

  const browseCut = (cut: (typeof CUTS)[number]) => {
    commitSearch("");
    resetFilters();
    if (cut.sort) setSort(cut.sort);
    if (cut.aspect) setAspect(cut.aspect);
    navigate("/");
  };

  return (
    <PageShell>
      <header className="max-w-2xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-mist-500">
          Explore
        </p>
        <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.1rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
          One archive,
          <br />
          <span className="text-gradient">every mood.</span>
        </h1>
        <p className="mt-4 text-[13.5px] leading-relaxed text-mist-400">
          Wallflow is wired straight into Wallhaven. Browse the archive by mood,
          sort and aspect ratio — everything stays in one quiet gallery.
        </p>
      </header>

      {/* Wallhaven hero */}
      <section className="mt-10">
        <div
          className={cn(
            "group relative overflow-hidden rounded-[28px] border border-white/[0.09] p-6 sm:p-8",
            "bg-gradient-to-br from-white/[0.07] via-white/[0.025] to-transparent",
            "shadow-[0_36px_90px_-44px_rgba(0,0,0,0.95)]",
          )}
        >
          <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-gradient-to-br from-[#8b9cff] via-[#a78bfa] to-[#5eead4] opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-40" />
          <span
            className="pointer-events-none absolute -bottom-14 left-6 select-none font-display text-[180px] font-semibold leading-none text-white/[0.025]"
            aria-hidden
          >
            01
          </span>

          <div className="relative grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div>
              <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-mist-500">
                <Sparkles className="h-3 w-3 text-sand" />
                The only source
              </span>
              <h2 className="mt-2 font-display text-[34px] font-semibold tracking-[-0.04em] text-mist-100 sm:text-[42px]">
                Wallhaven
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-mist-400">
                Millions of community-curated wallpapers across anime, gaming,
                abstract and photography. Wallflow normalizes every result into
                the same immersive, full-resolution gallery.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-mist-500">
                <span>
                  <strong className="font-semibold text-mist-200">1.2M+</strong>{" "}
                  pieces
                </span>
                <span className="h-3 w-px bg-white/10" />
                <span>
                  <strong className="font-semibold text-mist-200">3</strong>{" "}
                  categories
                </span>
                <span className="h-3 w-px bg-white/10" />
                <span>
                  <strong className="font-semibold text-mist-200">SFW</strong> by
                  default
                </span>
              </div>

              <button
                onClick={browseAll}
                className="mt-7 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[12.5px] font-semibold text-ink-950 shadow-[0_18px_40px_-18px_rgba(255,255,255,0.5)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                Open the full archive
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* fanned thumbnails */}
            <div className="relative h-[210px] w-full sm:h-[230px]">
              {MOCK_WALLPAPERS.slice(0, 4).map((wallpaper, index) => (
                <img
                  key={wallpaper.id}
                  src={wallpaper.thumbnailUrl}
                  alt=""
                  className="absolute left-1/2 top-1/2 h-[168px] w-[118px] rounded-2xl border border-white/15 object-cover shadow-[0_28px_60px_-20px_rgba(0,0,0,0.95)] transition-all duration-500 sm:h-[188px] sm:w-[134px]"
                  style={{
                    transform: `translate(-50%, -50%) translateX(${(index - 1.5) * 62}px) translateY(${Math.abs(index - 1.5) * 9}px) rotate(${(index - 1.5) * 7}deg)`,
                    zIndex: 10 - Math.abs(index - 1.5) * 2,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Curated cuts */}
      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-600">
              Curated cuts
            </p>
            <h2 className="mt-1.5 font-display text-[22px] font-semibold tracking-[-0.03em]">
              Start somewhere
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {CUTS.map((cut) => {
            const Icon = cut.icon;
            return (
              <button
                key={cut.id}
                onClick={() => browseCut(cut)}
                className="group relative h-[170px] overflow-hidden rounded-2xl border border-white/[0.07] text-left transition-all duration-500 hover:border-white/[0.18] hover:shadow-[0_30px_60px_-32px_rgba(0,0,0,0.95)]"
              >
                <img
                  src={`https://picsum.photos/seed/${cut.seed}/640/420`}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-55 transition-all duration-700 group-hover:scale-105 group-hover:opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 bg-black/30 text-white/80 backdrop-blur-md">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="mt-3 font-display text-[15px] font-semibold tracking-[-0.02em] text-white">
                    {cut.label}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-white/50">
                    {cut.description}
                  </p>
                </div>
                <ArrowUpRight className="absolute right-3.5 top-3.5 h-4 w-4 -translate-y-1 text-white/50 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-600">
              By mood
            </p>
            <h2 className="mt-1.5 font-display text-[22px] font-semibold tracking-[-0.03em]">
              Browse a feeling
            </h2>
          </div>
          <button
            onClick={() => browseCategory("all")}
            className="text-[12px] text-mist-400 transition-colors hover:text-mist-100"
          >
            Everything →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
          {CATEGORIES.filter((entry) => entry.id !== "all").map((entry) => (
            <button
              key={entry.id}
              onClick={() => browseCategory(entry.id)}
              className="group relative h-[150px] overflow-hidden rounded-2xl border border-white/[0.07] text-left transition-all duration-500 hover:border-white/[0.16]"
            >
              <img
                src={`https://picsum.photos/seed/${entry.seed}/640/360`}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-60 transition-all duration-700 group-hover:scale-105 group-hover:opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                <div>
                  <p className="font-display text-[15px] font-semibold tracking-[-0.02em] text-white">
                    {entry.label}
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/50">
                    Curated picks
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 -translate-y-1 text-white/40 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
