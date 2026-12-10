import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, Heart } from "lucide-react";
import type { Wallpaper } from "@/types";
import { cn, formatResolution, providerMeta } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { useLibraryStore } from "@/stores/use-library-store";
import { useDownloadStore } from "@/stores/use-download-store";

interface WallpaperTileProps {
  wallpaper: Wallpaper;
  index: number;
  priority?: boolean;
}

export function WallpaperTile({ wallpaper, index, priority = false }: WallpaperTileProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  // Cached images can finish before React attaches onLoad. Check completeness
  // once mounted so a tile never stays stuck behind its skeleton.
  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    if (image.complete) {
      if (image.naturalWidth > 0) setLoaded(true);
      else setFailed(true);
    }
  }, [wallpaper.thumbnailUrl]);

  const openPreview = useAppStore((state) => state.openPreview);
  const selectionMode = useAppStore((state) => state.selectionMode);
  const selected = useAppStore((state) => state.selectedIds.includes(wallpaper.id));
  const toggleSelected = useAppStore((state) => state.toggleSelected);

  const favorite = useLibraryStore((state) =>
    state.favorites.some((entry) => entry.id === wallpaper.id),
  );
  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);
  const startDownload = useDownloadStore((state) => state.startDownload);
  const provider = providerMeta(wallpaper.providerId);

  const handleOpen = () => {
    if (selectionMode) {
      toggleSelected(wallpaper.id);
      return;
    }
    openPreview(wallpaper);
  };

  return (
    <motion.figure
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: Math.min((index % 8) * 0.02, 0.14),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="min-w-0"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Preview ${wallpaper.title}`}
        onClick={handleOpen}
        onMouseEnter={() => {
          const image = new Image();
          image.src = wallpaper.previewUrl;
        }}
        onPointerDown={() => {
          // Touch devices never fire hover, so warm the preview on first press
          // to keep the modal from opening on a blank stage.
          const image = new Image();
          image.src = wallpaper.previewUrl;
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleOpen();
          }
        }}
        className={cn(
          "group relative block w-full cursor-pointer overflow-hidden rounded-2xl border bg-ink-800/80 text-left",
          "transition-all duration-500 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
          selected
            ? "border-accent/50 shadow-[0_0_0_1px_rgba(151,167,255,0.35),0_24px_60px_-30px_rgba(100,120,255,0.5)]"
            : "border-white/[0.06] hover:border-white/[0.14] hover:shadow-[0_30px_70px_-32px_rgba(0,0,0,0.95)]",
        )}
        style={{ aspectRatio: `${wallpaper.width} / ${wallpaper.height}` }}
      >
        {!loaded && !failed && (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(150deg, ${wallpaper.colors[0] ?? "#14141c"}, ${wallpaper.colors[2] ?? "#4a4a5e"})`,
            }}
            aria-hidden
          >
            <div className="absolute inset-0 bg-ink-950/55" />
            <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
            <div className="absolute inset-0 shimmer" />
          </div>
        )}

        {failed ? (
          <div
            className="absolute inset-0 grid place-items-center"
            style={{
              background: `linear-gradient(150deg, ${wallpaper.colors[0] ?? "#14141c"}, ${wallpaper.colors[2] ?? "#4a4a5e"})`,
            }}
          >
            <span className="px-6 text-center font-display text-lg font-medium text-white/70">
              {wallpaper.title}
            </span>
          </div>
        ) : (
          <img
            ref={imageRef}
            src={wallpaper.thumbnailUrl}
            alt={wallpaper.title}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={cn(
              "absolute inset-0 h-full w-full object-cover",
              "transition-[transform,opacity,filter] duration-500 ease-out",
              "group-hover:scale-[1.035]",
              loaded ? "opacity-100" : "opacity-0",
            )}
          />
        )}

        {/* depth + legibility layers */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/10 opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_110%,rgba(0,0,0,0.55),transparent_70%)]" />
        </div>

        {/* top row */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-white/80 opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: wallpaper.colors[2] }}
            />
            {provider.name}
          </span>

          <button
            onClick={(event) => {
              event.stopPropagation();
              toggleSelected(wallpaper.id);
            }}
            aria-label={selected ? "Deselect wallpaper" : "Select wallpaper"}
            aria-pressed={selected}
            className={cn(
              "grid h-6 w-6 place-items-center rounded-[7px] border backdrop-blur-md transition-all duration-200",
              selected
                ? "border-accent/60 bg-accent text-ink-950 opacity-100 shadow-[0_4px_16px_-4px_rgba(151,167,255,0.7)]"
                : "border-white/25 bg-black/35 opacity-0 hover:border-white/50 hover:bg-black/60 group-hover:opacity-100",
              selectionMode && !selected && "opacity-100",
            )}
          >
            {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </button>
        </div>

        {/* hover actions */}
        <div className="absolute bottom-3 right-3 flex translate-y-1 items-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={(event) => {
              event.stopPropagation();
              toggleFavorite(wallpaper);
            }}
            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition-all duration-200",
              favorite
                ? "border-rose/40 bg-rose/20 text-rose"
                : "border-white/15 bg-black/40 text-white/85 hover:border-white/30 hover:bg-black/60",
            )}
          >
            <Heart
              className="h-4 w-4"
              strokeWidth={1.9}
              fill={favorite ? "currentColor" : "none"}
            />
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation();
              startDownload(wallpaper);
            }}
            aria-label="Download wallpaper"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/40 text-white/85 backdrop-blur-md transition-all duration-200 hover:border-white/30 hover:bg-white hover:text-ink-950"
          >
            <Download className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* bottom meta */}
        <figcaption className="absolute inset-x-0 bottom-0 translate-y-1.5 p-3.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="truncate pr-24 font-display text-[13.5px] font-medium tracking-[-0.01em] text-white">
            {wallpaper.title}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-white/60">
            <span>{formatResolution(wallpaper.width, wallpaper.height)}</span>
            <span className="h-0.5 w-0.5 rounded-full bg-white/40" />
            <span className="truncate">{wallpaper.authorName}</span>
          </p>
        </figcaption>
      </div>
    </motion.figure>
  );
}
