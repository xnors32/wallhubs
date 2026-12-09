import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  CATEGORIES,
  MOCK_WALLPAPERS,
  PROVIDERS,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { PageShell } from "@/components/layout/PageShell";

export function Explore() {
  const navigate = useNavigate();
  const setProviders = useAppStore((state) => state.setProviders);
  const setCategory = useAppStore((state) => state.setCategory);
  const commitSearch = useAppStore((state) => state.commitSearch);

  const browseProvider = (providerId: (typeof PROVIDERS)[number]["id"]) => {
    commitSearch("");
    setCategory(null);
    setProviders([providerId]);
    navigate("/");
  };

  const browseCategory = (categoryId: string) => {
    commitSearch("");
    setProviders([]);
    setCategory(categoryId === "all" ? null : categoryId);
    navigate("/");
  };

  return (
    <PageShell>
      <header className="max-w-2xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-mist-500">
          Sources
        </p>
        <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.1rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
          Every archive,
          <br />
          <span className="text-gradient">one front door.</span>
        </h1>
        <p className="mt-4 text-[13.5px] leading-relaxed text-mist-400">
          Wallflow normalizes each provider into the same quiet gallery. Pick a
          source when you want its character — or search all of them at once.
        </p>
      </header>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        {PROVIDERS.map((provider, index) => {
          const gallery = MOCK_WALLPAPERS.filter(
            (wallpaper) => wallpaper.providerId === provider.id,
          ).slice(0, 3);

          return (
            <button
              key={provider.id}
              onClick={() => browseProvider(provider.id)}
              className={cn(
                "group relative h-[280px] overflow-hidden rounded-[24px] border border-white/[0.08] p-6 text-left",
                "bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-transparent",
                "shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)] transition-all duration-500",
                "hover:border-white/[0.18] hover:shadow-[0_44px_90px_-40px_rgba(0,0,0,1)]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
              )}
            >
              <div
                className={cn(
                  "pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-gradient-to-br opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-45",
                  provider.accent,
                )}
              />
              <span
                className="pointer-events-none absolute -bottom-10 left-4 select-none font-display text-[150px] font-semibold leading-none text-white/[0.025]"
                aria-hidden
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              {/* fanned thumbnails */}
              <div className="pointer-events-none absolute right-6 top-7 h-32 w-36">
                {gallery.map((wallpaper, thumbIndex) => (
                  <img
                    key={wallpaper.id}
                    src={wallpaper.thumbnailUrl}
                    alt=""
                    className="absolute right-0 top-0 h-[104px] w-[72px] rounded-xl border border-white/15 object-cover shadow-[0_20px_40px_-16px_rgba(0,0,0,0.9)] transition-all duration-500"
                    style={{
                      transform: `translateX(${thumbIndex * -26}px) translateY(${thumbIndex * 8}px) rotate(${(thumbIndex - 1) * 7}deg)`,
                      zIndex: 3 - thumbIndex,
                    }}
                  />
                ))}
              </div>

              <div className="relative flex h-full flex-col">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-mist-500">
                  {provider.tagline}
                </span>
                <h2 className="mt-1.5 font-display text-[26px] font-semibold tracking-[-0.035em] text-mist-100">
                  {provider.name}
                </h2>

                <div className="mt-auto max-w-[62%]">
                  <p className="text-[12px] leading-relaxed text-mist-400">
                    {provider.description}
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-[11px] font-medium text-mist-300">
                      {provider.count} pieces
                    </span>
                    <span className="h-3 w-px bg-white/10" />
                    <span className="truncate text-[10.5px] text-mist-500">
                      {provider.categories.slice(0, 3).join(" · ")}
                    </span>
                  </div>
                </div>

                <span className="absolute bottom-0 right-0 grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-white/[0.06] text-mist-200 backdrop-blur-md transition-all duration-300 group-hover:border-white/25 group-hover:bg-white group-hover:text-ink-950">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          );
        })}
      </section>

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
