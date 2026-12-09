import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Download,
  FolderHeart,
  Heart,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { Collection, Wallpaper } from "@/types";
import {
  cn,
  formatRelativeTime,
  providerMeta,
} from "@/lib/utils";
import { useLibraryStore } from "@/stores/use-library-store";
import { useDownloadStore } from "@/stores/use-download-store";
import { useToastStore } from "@/stores/use-toast-store";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { MasonryGrid } from "@/components/gallery/MasonryGrid";

function CollectionCover({
  covers,
  fallbackColors,
  className,
}: {
  covers: string[];
  fallbackColors?: string[];
  className?: string;
}) {
  if (covers.length === 0) {
    return (
      <div
        className={cn("absolute inset-0", className)}
        style={{
          background: fallbackColors
            ? `linear-gradient(150deg, ${fallbackColors[0]}, ${fallbackColors[2]} 55%, ${fallbackColors[3]})`
            : "linear-gradient(150deg, #15151e, #1e2233 55%, #2a3358)",
        }}
      >
        <div className="grid h-full place-items-center">
          <FolderHeart className="h-8 w-8 text-white/25" />
        </div>
      </div>
    );
  }

  const columns = Math.min(3, covers.length);

  return (
    <div
      className="absolute inset-0 grid"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {covers.slice(0, columns).map((cover, slot) => (
        <div key={`${cover}-${slot}`} className="relative overflow-hidden">
          <img
            src={cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-black/10" />
        </div>
      ))}
    </div>
  );
}

function CollectionCard({
  collection,
  onClick,
}: {
  collection: Collection;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group text-left focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] border border-white/[0.07] shadow-[0_24px_60px_-38px_rgba(0,0,0,0.95)] transition-all duration-500 group-hover:border-white/[0.16] group-hover:shadow-[0_36px_80px_-38px_rgba(0,0,0,1)]">
        <CollectionCover covers={collection.cover} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-black/10" />
        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/35 text-white/80 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
        <span className="absolute bottom-3 left-3 rounded-full border border-white/12 bg-black/40 px-2.5 py-1 text-[10px] font-medium text-white/75 backdrop-blur-md">
          {collection.items.length} wallpaper{collection.items.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h3 className="truncate font-display text-[14.5px] font-semibold tracking-[-0.02em] text-mist-100">
            {collection.name}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-mist-500">
            {collection.description || "No description"}
          </p>
        </div>
        <span className="shrink-0 text-[10px] text-mist-600">
          {formatRelativeTime(collection.updatedAt)}
        </span>
      </div>
    </button>
  );
}

function NewCollectionDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createCollection = useLibraryStore((state) => state.createCollection);
  const push = useToastStore((state) => state.push);

  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75] grid place-items-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-md"
          />
          <motion.form
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) return;
              createCollection(name.trim(), description.trim());
              push({ title: "Collection created", description: name.trim() });
              onClose();
            }}
            className="glass-strong relative w-full max-w-md rounded-3xl p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-500">
                  New collection
                </p>
                <h2 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.03em]">
                  Make a shelf
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="text-[11px] font-medium text-mist-400">Name</span>
                <input
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Midnight drives"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/[0.09] bg-white/[0.04] px-3.5 text-[13.5px] text-mist-100 placeholder:text-mist-600 transition-colors focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-mist-400">
                  Description
                </span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What belongs on this shelf?"
                  rows={3}
                  className="mt-1.5 w-full resize-none rounded-xl border border-white/[0.09] bg-white/[0.04] px-3.5 py-3 text-[13.5px] text-mist-100 placeholder:text-mist-600 transition-colors focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={!name.trim()}>
                Create collection
              </Button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}

function CollectionDetail({
  collection,
  onClose,
}: {
  collection: Collection;
  onClose: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const deleteCollection = useLibraryStore((state) => state.deleteCollection);
  const startDownload = useDownloadStore((state) => state.startDownload);
  const push = useToastStore((state) => state.push);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[72] flex items-start justify-center overflow-y-auto p-3 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xl"
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.985 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="relative z-10 w-full max-w-[1100px] overflow-hidden rounded-[26px] border border-white/[0.09] bg-ink-900/85 shadow-[0_60px_140px_-40px_rgba(0,0,0,1)] backdrop-blur-3xl"
      >
        <div className="relative h-[200px] overflow-hidden sm:h-[240px]">
          <CollectionCover
            covers={collection.cover}
            fallbackColors={
              collection.items[0]?.colors ?? ["#111a33", "", "#7d90ff", "#d6ddff"]
            }
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/30 to-black/10" />

          <div className="absolute inset-x-0 top-0 flex justify-end p-4">
            <button
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/12 bg-black/40 text-white/80 backdrop-blur-md transition-colors hover:bg-black/65 hover:text-white"
              aria-label="Close collection"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
                  Collection
                </p>
                <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.035em] text-white sm:text-[30px]">
                  {collection.name}
                </h2>
                <p className="mt-1 max-w-lg text-[12px] text-white/55">
                  {collection.description}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-9"
                  onClick={() => {
                    collection.items.forEach((item) => startDownload(item));
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download all
                </Button>
                {confirming ? (
                  <Button
                    size="sm"
                    variant="danger"
                    className="h-9"
                    onClick={() => {
                      deleteCollection(collection.id);
                      push({ title: "Collection deleted", description: collection.name });
                      onClose();
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Confirm
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-9"
                    onClick={() => setConfirming(true)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {collection.items.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-white/[0.08] py-20 text-center">
              <FolderHeart className="h-8 w-8 text-mist-600" />
              <p className="mt-3 text-[13px] text-mist-400">This shelf is empty</p>
              <p className="mt-1 max-w-xs text-[11.5px] text-mist-600">
                Hover any wallpaper and open its preview to add it here.
              </p>
            </div>
          ) : (
            <MasonryGrid wallpapers={collection.items} />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Collections() {
  const collections = useLibraryStore((state) => state.collections);
  const favorites = useLibraryStore((state) => state.favorites);
  const startDownload = useDownloadStore((state) => state.startDownload);
  const [selected, setSelected] = useState<Collection | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const favoritesCollection = useMemo<Collection>(
    () => ({
      id: "favorites",
      name: "Favorites",
      description: "Everything you hearted, across every source.",
      cover: favorites.slice(0, 3).map((item) => item.thumbnailUrl),
      items: favorites,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }),
    [favorites],
  );

  return (
    <>
      <PageShell>
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-mist-500">
              Your library
            </p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.1rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
              Collections
            </h1>
            <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-mist-400">
              {collections.length} shelf{collections.length === 1 ? "" : "s"} ·{" "}
              {collections.reduce((sum, entry) => sum + entry.items.length, 0)} pieces
              saved locally. Nothing leaves this machine.
            </p>
          </div>

          <Button variant="primary" onClick={() => setNewOpen(true)}>
            <Plus className="h-4 w-4" />
            New collection
          </Button>
        </header>

        <section className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <Heart className="h-3.5 w-3.5 text-rose" fill="currentColor" />
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist-400">
              Pinned
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            <CollectionCard
              collection={favoritesCollection}
              onClick={() => setSelected(favoritesCollection)}
            />

            {collections.map((collection) => (
              <CollectionCard
                key={collection.id}
                collection={collection}
                onClick={() => setSelected(collection)}
              />
            ))}

            <button
              onClick={() => setNewOpen(true)}
              className="group text-left focus-visible:outline-none"
            >
              <div className="grid aspect-[4/3] place-items-center rounded-[20px] border border-dashed border-white/[0.1] bg-white/[0.015] transition-all duration-300 group-hover:border-white/20 group-hover:bg-white/[0.035]">
                <div className="flex flex-col items-center">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-mist-400 transition-all duration-300 group-hover:scale-105 group-hover:text-mist-100">
                    <Plus className="h-5 w-5" />
                  </span>
                  <span className="mt-3 text-[12.5px] font-medium text-mist-400 transition-colors group-hover:text-mist-200">
                    New collection
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-mist-600">
                Group wallpapers by mood, project or setup.
              </p>
            </button>
          </div>
        </section>

        <section className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            {
              label: "Saved locally",
              value: `${favorites.length + collections.reduce((s, c) => s + c.items.length, 0)}`,
              hint: "Across every shelf",
            },
            {
              label: "Sources used",
              value: `${new Set([...favorites, ...collections.flatMap((c) => c.items)].map((w) => w.providerId)).size || 0}`,
              hint: "Of five available",
            },
            {
              label: "Ready to export",
              value: `${collections.length}`,
              hint: "Collection manifests",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="surface-card rounded-2xl px-5 py-4"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-600">
                {stat.label}
              </p>
              <p className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-mist-100">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] text-mist-500">{stat.hint}</p>
            </div>
          ))}
        </section>
      </PageShell>

      <AnimatePresence>
        {selected && (
          <CollectionDetail
            key={selected.id}
            collection={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>

      <NewCollectionDialog open={newOpen} onClose={() => setNewOpen(false)} />
    </>
  );
}
