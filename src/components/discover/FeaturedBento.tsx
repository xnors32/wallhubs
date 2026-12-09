import { ArrowUpRight, Sparkles } from "lucide-react";
import { useFeaturedWallpapers } from "@/hooks/use-wallpapers";
import { cn, formatResolution, providerMeta } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import type { Wallpaper } from "@/types";

function FeaturedCard({
  wallpaper,
  large = false,
}: {
  wallpaper: Wallpaper;
  large?: boolean;
}) {
  const openPreview = useAppStore((state) => state.openPreview);
  const provider = providerMeta(wallpaper.providerId);

  return (
    <button
      onClick={() => openPreview(wallpaper)}
      className={cn(
        "group relative block w-full overflow-hidden rounded-[22px] border border-white/[0.08] text-left",
        "shadow-[0_36px_80px_-40px_rgba(0,0,0,0.95)] transition-all duration-500",
        "hover:border-white/[0.18] hover:shadow-[0_50px_110px_-40px_rgba(0,0,0,1)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
        large ? "h-[400px] sm:h-[480px] lg:h-[524px]" : "h-[220px] lg:h-[254px]",
      )}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(150deg, ${wallpaper.colors[0]}, ${wallpaper.colors[2]})`,
        }}
      />
      <img
        src={wallpaper.thumbnailUrl.replace("/760/", "/1200/")}
        alt={wallpaper.title}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.045]"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_20%_0%,rgba(255,255,255,0.09),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-5">
        <span className="flex items-center gap-1.5 rounded-full border border-white/12 bg-black/40 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
          <span
            className={cn("h-1.5 w-1.5 rounded-full bg-gradient-to-br", provider.accent)}
          />
          {provider.name}
        </span>

        {large && (
          <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] text-white/70 backdrop-blur-md">
            <Sparkles className="h-3 w-3" />
            Featured
          </span>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/50">
            {wallpaper.category}
          </p>
          <h3
            className={cn(
              "mt-1.5 truncate font-display font-semibold tracking-[-0.03em] text-white",
              large ? "text-[24px] sm:text-[30px]" : "text-[17px] sm:text-lg",
            )}
          >
            {wallpaper.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/55">
            <span>{wallpaper.authorName}</span>
            <span className="h-0.5 w-0.5 rounded-full bg-white/40" />
            <span>{formatResolution(wallpaper.width, wallpaper.height)}</span>
          </p>
        </div>

        <span
          className={cn(
            "grid shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.08] text-white/85 backdrop-blur-md",
            "translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100",
            large ? "h-11 w-11" : "h-9 w-9",
          )}
        >
          <ArrowUpRight className={large ? "h-5 w-5" : "h-4 w-4"} />
        </span>
      </div>
    </button>
  );
}

export function FeaturedBento() {
  const { data, isLoading } = useFeaturedWallpapers();

  if (isLoading || !data || data.length < 3) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="h-[400px] rounded-[22px] border border-white/[0.05] bg-white/[0.02] shimmer sm:h-[480px] lg:h-[524px]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="h-[220px] rounded-[22px] border border-white/[0.05] bg-white/[0.02] shimmer lg:h-[254px]" />
          <div className="h-[220px] rounded-[22px] border border-white/[0.05] bg-white/[0.02] shimmer lg:h-[254px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
      <FeaturedCard wallpaper={data[0]} large />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <FeaturedCard wallpaper={data[1]} />
        <FeaturedCard wallpaper={data[2]} />
      </div>
    </div>
  );
}
