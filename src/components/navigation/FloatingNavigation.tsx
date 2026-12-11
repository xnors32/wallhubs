import { motion } from "framer-motion";
import {
  Check,
  Compass,
  Download,
  FolderHeart,
  Layers,
  Search,
  Settings2,
  SlidersHorizontal,
  SquareCheck,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { useDownloadStore } from "@/stores/use-download-store";
import { Logo } from "./Logo";

const NAV_ITEMS = [
  { to: "/", label: "Discover", icon: Compass },
  { to: "/explore", label: "Explore", icon: Layers },
  { to: "/collections", label: "Collections", icon: FolderHeart },
  { to: "/downloads", label: "Downloads", icon: Download },
];

function useActiveCount() {
  return useDownloadStore(
    (state) =>
      state.tasks.filter((task) =>
        ["queued", "downloading", "paused"].includes(task.status),
      ).length,
  );
}

export function FloatingNavigation() {
  const location = useLocation();
  const openSearch = useAppStore((state) => state.openSearch);
  const openFilters = useAppStore((state) => state.openFilters);
  const selectionMode = useAppStore((state) => state.selectionMode);
  const toggleSelectionMode = useAppStore((state) => state.toggleSelectionMode);
  const category = useAppStore((state) => state.category);
  const aspect = useAppStore((state) => state.aspect);
  const minWidth = useAppStore((state) => state.minWidth);
  const sort = useAppStore((state) => state.sort);
  const purity = useAppStore((state) => state.purity);
  const activeDownloads = useActiveCount();

  const onDiscover = location.pathname === "/";
  const purityFiltered = purity.length !== 1 || !purity.includes("sfw");
  const activeFilters =
    (category ? 1 : 0) +
    (aspect ? 1 : 0) +
    (minWidth ? 1 : 0) +
    (sort !== "relevance" ? 1 : 0) +
    (purityFiltered ? 1 : 0);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-ink-950 shadow-[0_20px_50px_-32px_rgba(0,0,0,0.95)]">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-1 px-4 sm:px-6">
          <Logo />

          <nav className="ml-2 hidden items-center gap-0.5 md:flex">
            {NAV_ITEMS.map((item) => {
              const active =
                item.to === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "relative flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-200",
                    active ? "text-white" : "text-mist-400 hover:text-mist-100",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl border border-white/[0.09] bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                  {item.to === "/downloads" && activeDownloads > 0 && (
                    <span className="relative grid h-4 min-w-4 place-items-center rounded-full bg-accent/20 px-1 text-[10px] font-semibold text-accent-strong ring-1 ring-accent/30">
                      {activeDownloads}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            {onDiscover && (
              <>
                <button
                  onClick={openFilters}
                  className={cn(
                    "relative flex h-9 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-2.5 text-mist-400",
                    "transition-all duration-200 hover:border-white/12 hover:bg-white/[0.06] hover:text-mist-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                  )}
                  aria-label="Open filters"
                >
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />
                  <span className="hidden text-[12.5px] lg:block">Filters</span>
                  {activeFilters > 0 && (
                    <span className="grid h-4 min-w-4 place-items-center rounded-full bg-accent/25 px-1 text-[9.5px] font-semibold text-accent-strong">
                      {activeFilters}
                    </span>
                  )}
                </button>

                <button
                  onClick={toggleSelectionMode}
                  className={cn(
                    "flex h-9 items-center gap-2 rounded-xl border px-2.5 transition-all duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                    selectionMode
                      ? "border-accent/35 bg-accent/15 text-accent-strong"
                      : "border-white/[0.06] bg-white/[0.03] text-mist-400 hover:border-white/12 hover:bg-white/[0.06] hover:text-mist-200",
                  )}
                  aria-pressed={selectionMode}
                  aria-label={selectionMode ? "Finish selecting" : "Select wallpapers"}
                >
                  {selectionMode ? (
                    <Check className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <SquareCheck className="h-4 w-4" strokeWidth={1.8} />
                  )}
                  <span className="hidden text-[12.5px] lg:block">
                    {selectionMode ? "Done" : "Select"}
                  </span>
                </button>
              </>
            )}

            <button
              onClick={openSearch}
              className={cn(
                "group flex h-9 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] pl-2.5 pr-1.5 text-mist-400",
                "transition-all duration-200 hover:border-white/12 hover:bg-white/[0.06] hover:text-mist-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
              )}
              aria-label="Open global search"
            >
              <Search className="h-4 w-4" strokeWidth={1.8} />
              <span className="hidden text-[12.5px] sm:block">Search</span>
              <kbd className="hidden items-center rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-sans text-[10px] font-medium text-mist-500 sm:flex">
                Ctrl K
              </kbd>
            </button>

            <Link
              to="/settings"
              aria-label="Settings"
              className={cn(
                "relative grid h-9 w-9 place-items-center rounded-xl border border-transparent text-mist-400 transition-all duration-200",
                "hover:border-white/10 hover:bg-white/[0.06] hover:text-mist-100",
                location.pathname.startsWith("/settings") &&
                  "border-white/10 bg-white/[0.06] text-mist-100",
              )}
            >
              <Settings2 className="h-[17px] w-[17px]" strokeWidth={1.8} />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile dock */}
      <nav className="fixed inset-x-0 bottom-4 z-40 px-4 md:hidden">
        <div className="glass mx-auto flex max-w-md items-center justify-between rounded-2xl p-1.5">
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "relative flex h-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[9.5px] font-medium transition-colors",
                  active ? "text-white" : "text-mist-500",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="dock-active"
                    className="absolute inset-0 rounded-xl border border-white/[0.08] bg-white/[0.07]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon className="relative h-[18px] w-[18px]" strokeWidth={1.8} />
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
