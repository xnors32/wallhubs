import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Download,
  FolderPlus,
  Heart,
  X,
} from "lucide-react";
import { MOCK_WALLPAPERS } from "@/lib/mock-data";
import {
  aspectRatio,
  cn,
  formatBytes,
  formatResolution,
  providerMeta,
} from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { useDownloadStore } from "@/stores/use-download-store";
import { useLibraryStore } from "@/stores/use-library-store";
import { useSettingsStore } from "@/stores/use-settings-store";
import { useToastStore } from "@/stores/use-toast-store";
import { Button } from "@/components/ui/button";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-[11.5px] text-mist-500">{label}</dt>
      <dd className="text-right text-[12px] font-medium text-mist-200">{value}</dd>
    </div>
  );
}

export function WallpaperPreview() {
  const preview = useAppStore((state) => state.preview);
  const closePreview = useAppStore((state) => state.closePreview);
  const openPreview = useAppStore((state) => state.openPreview);
  const startDownload = useDownloadStore((state) => state.startDownload);
  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);
  const favorites = useLibraryStore((state) => state.favorites);
  const collections = useLibraryStore((state) => state.collections);
  const addToCollection = useLibraryStore((state) => state.addToCollection);
  const push = useToastStore((state) => state.push);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [confirmDownload, setConfirmDownload] = useState(false);
  const confirmTimer = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const confirmBeforeDownload = useSettingsStore(
    (state) => state.settings.confirmBeforeDownload,
  );

  const favorite = preview
    ? favorites.some((entry) => entry.id === preview.id)
    : false;

  const related = useMemo(() => {
    if (!preview) return [];
    return MOCK_WALLPAPERS.filter(
      (wallpaper) =>
        wallpaper.id !== preview.id &&
        (wallpaper.category === preview.category ||
          wallpaper.tags.some((tag) => preview.tags.includes(tag))),
    ).slice(0, 6);
  }, [preview]);

  useEffect(() => {
    if (!preview) return;
    setImageLoaded(false);
    setCollectionsOpen(false);
    setConfirmDownload(false);
    if (confirmTimer.current) window.clearTimeout(confirmTimer.current);
    panelRef.current?.scrollTo({ top: 0 });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePreview();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [preview, closePreview]);

  const provider = preview ? providerMeta(preview.providerId) : null;

  const handleDownload = () => {
    if (!preview) return;
    if (confirmBeforeDownload && !confirmDownload) {
      setConfirmDownload(true);
      if (confirmTimer.current) window.clearTimeout(confirmTimer.current);
      confirmTimer.current = window.setTimeout(
        () => setConfirmDownload(false),
        4000,
      );
      return;
    }
    setConfirmDownload(false);
    startDownload(preview);
  };

  return (
    <AnimatePresence>
      {preview && provider && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-2.5 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closePreview}
            className="absolute inset-0 bg-black/70 backdrop-blur-xl"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.965, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.975, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={cn(
              "relative z-10 flex h-[94dvh] max-h-[94dvh] w-full max-w-[1900px] flex-col overflow-hidden rounded-[26px] 2xl:max-w-[2200px]",
              "border border-white/[0.1] bg-ink-900/80 shadow-[0_60px_140px_-40px_rgba(0,0,0,0.95)] backdrop-blur-3xl",
              "lg:flex-row",
            )}
          >
            {/* image stage */}
            <div className="relative flex h-[46dvh] flex-none items-center justify-center overflow-hidden bg-black/35 lg:h-full lg:min-h-0 lg:flex-1">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-70 blur-3xl"
                style={{
                  background: `radial-gradient(60% 55% at 50% 50%, ${preview.colors[2]}55, transparent 72%)`,
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_50%,transparent_40%,rgba(0,0,0,0.5)_100%)]" />

              {!imageLoaded && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 scale-110 bg-contain bg-center bg-no-repeat opacity-60 blur-2xl"
                  style={{ backgroundImage: `url(${preview.thumbnailUrl})` }}
                />
              )}

              <motion.img
                key={preview.id}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: imageLoaded ? 1 : 0, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                src={preview.originalUrl}
                alt={preview.title}
                onLoad={() => setImageLoaded(true)}
                className="absolute inset-0 h-full w-full object-contain"
              />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-white/12 bg-black/45 px-2.5 py-1 text-[10.5px] font-medium text-white/85 backdrop-blur-md">
                    {formatResolution(preview.width, preview.height)}
                  </span>
                  <span className="rounded-full border border-white/12 bg-black/45 px-2.5 py-1 text-[10.5px] font-medium uppercase text-white/85 backdrop-blur-md">
                    {preview.fileType}
                  </span>
                  <span className="rounded-full border border-white/12 bg-black/45 px-2.5 py-1 text-[10.5px] font-medium text-white/85 backdrop-blur-md">
                    {aspectRatio(preview.width, preview.height)}
                  </span>
                </div>
                <span className="hidden rounded-full border border-white/12 bg-black/45 px-2.5 py-1 text-[10.5px] text-white/70 backdrop-blur-md sm:block">
                  {formatBytes(preview.fileSize)}
                </span>
              </div>
            </div>

            {/* details panel */}
            <div
              ref={panelRef}
              className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto border-t border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-transparent lg:w-[392px] lg:flex-none lg:border-l lg:border-t-0"
            >
              <div className="flex items-start justify-between gap-3 px-6 pb-5 pt-6">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full bg-gradient-to-br",
                        provider.accent,
                      )}
                    />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                      {provider.name}
                    </span>
                    <span className="text-[10px] text-mist-600">·</span>
                    <span className="text-[10px] uppercase tracking-[0.1em] text-mist-600">
                      {preview.category}
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-display text-[22px] font-semibold leading-tight tracking-[-0.025em] text-mist-100">
                    {preview.title}
                  </h2>
                  <p className="mt-1.5 text-[12.5px] text-mist-500">
                    by{" "}
                    <span className="text-mist-300">{preview.authorName}</span>
                  </p>
                </div>

                <button
                  onClick={closePreview}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-mist-400 transition-colors hover:bg-white/[0.08] hover:text-mist-100"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-6">
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    className={cn(
                      "h-11 flex-1 rounded-xl",
                      confirmDownload && "bg-mint text-ink-950 hover:bg-mint/90",
                    )}
                    onClick={handleDownload}
                  >
                    {confirmDownload ? (
                      <Check className="h-4 w-4" strokeWidth={2.4} />
                    ) : (
                      <Download className="h-4 w-4" strokeWidth={2} />
                    )}
                    {confirmDownload ? "Confirm download" : "Download"}
                  </Button>
                  <button
                    onClick={() => toggleFavorite(preview)}
                    className={cn(
                      "grid h-11 w-11 place-items-center rounded-xl border transition-all duration-200",
                      favorite
                        ? "border-rose/35 bg-rose/15 text-rose"
                        : "border-white/10 bg-white/[0.04] text-mist-300 hover:bg-white/[0.08] hover:text-mist-100",
                    )}
                    aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
                  >
                    <Heart
                      className="h-[18px] w-[18px]"
                      fill={favorite ? "currentColor" : "none"}
                      strokeWidth={1.9}
                    />
                  </button>
                  <a
                    href={preview.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist-300 transition-colors hover:bg-white/[0.08] hover:text-mist-100"
                    aria-label="Open original source"
                  >
                    <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </a>
                  <div className="relative">
                    <button
                      onClick={() => setCollectionsOpen((value) => !value)}
                      className={cn(
                        "grid h-11 w-11 place-items-center rounded-xl border transition-all duration-200",
                        collectionsOpen
                          ? "border-white/20 bg-white/[0.1] text-mist-100"
                          : "border-white/10 bg-white/[0.04] text-mist-300 hover:bg-white/[0.08] hover:text-mist-100",
                      )}
                      aria-label="Add to collection"
                    >
                      <FolderPlus className="h-[18px] w-[18px]" strokeWidth={1.9} />
                    </button>

                    <AnimatePresence>
                      {collectionsOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.16 }}
                          className="glass-strong absolute bottom-[calc(100%+8px)] right-0 z-20 w-64 rounded-xl p-1.5"
                        >
                          <p className="px-2.5 pb-1 pt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-mist-600">
                            Add to collection
                          </p>
                          {collections.length === 0 && (
                            <p className="px-2.5 py-2 text-[12px] text-mist-500">
                              No collections yet.
                            </p>
                          )}
                          {collections.map((collection) => {
                            const inside = collection.items.some(
                              (item) => item.id === preview.id,
                            );
                            return (
                              <button
                                key={collection.id}
                                onClick={() => {
                                  if (inside) return;
                                  const added = addToCollection(
                                    collection.id,
                                    preview,
                                  );
                                  if (added) {
                                    push({
                                      title: "Added to collection",
                                      description: collection.name,
                                    });
                                    setCollectionsOpen(false);
                                  }
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] text-mist-300 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
                              >
                                <span className="flex-1 truncate">
                                  {collection.name}
                                </span>
                                {inside ? (
                                  <Check className="h-3.5 w-3.5 text-mint" />
                                ) : (
                                  <span className="text-[10.5px] text-mist-600">
                                    {collection.items.length}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="px-6 pt-6">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-600">
                    Details
                  </p>
                  <div className="flex items-center gap-1">
                    {preview.colors.slice(0, 4).map((color) => (
                      <span
                        key={color}
                        className="h-3.5 w-3.5 rounded-full ring-1 ring-inset ring-white/20"
                        style={{ background: color }}
                      />
                    ))}
                  </div>
                </div>
                <dl className="mt-1 divide-y divide-white/[0.055]">
                  <DetailRow label="Resolution" value={formatResolution(preview.width, preview.height)} />
                  <DetailRow label="Aspect ratio" value={aspectRatio(preview.width, preview.height)} />
                  <DetailRow label="File size" value={formatBytes(preview.fileSize)} />
                  <DetailRow label="Format" value={preview.fileType.toUpperCase()} />
                  <DetailRow label="Provider" value={provider.name} />
                </dl>
              </div>

              <div className="px-6 pt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-600">
                  Tags
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {Array.from(
                    new Set([preview.category, ...preview.tags].filter(Boolean)),
                  ).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11px] text-mist-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {related.length > 0 && (
                <div className="mt-6 border-t border-white/[0.06] px-6 pb-6 pt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-600">
                    More like this
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {related.slice(0, 6).map((wallpaper) => (
                      <button
                        key={wallpaper.id}
                        onClick={() => openPreview(wallpaper)}
                        className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-white/[0.06] bg-ink-800"
                      >
                        <img
                          src={wallpaper.thumbnailUrl}
                          alt={wallpaper.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
