import { useEffect } from "react";
import { MotionConfig, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { FloatingNavigation } from "@/components/navigation/FloatingNavigation";
import { GalleryFilters } from "@/components/gallery/GalleryFilters";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import { WallpaperPreview } from "@/components/preview/WallpaperPreview";
import { DownloadPanel } from "@/components/downloads/DownloadPanel";
import { Toaster } from "@/components/feedback/Toaster";
import { useAppStore } from "@/stores/use-app-store";
import { useSettingsStore } from "@/stores/use-settings-store";
import { AppRoutes } from "./router";

const EASE = [0.22, 1, 0.36, 1] as const;

export function App() {
  const location = useLocation();
  const openSearch = useAppStore((state) => state.openSearch);
  const filtersOpen = useAppStore((state) => state.filtersOpen);
  const closeFilters = useAppStore((state) => state.closeFilters);
  const reduceMotion = useSettingsStore((state) => state.settings.reduceMotion);
  const theme = useSettingsStore((state) => state.settings.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        openSearch();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openSearch]);

  return (
    <MotionConfig
      reducedMotion={reduceMotion ? "always" : "never"}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <div className="relative min-h-dvh">
        <FloatingNavigation />

        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <AppRoutes />
        </motion.div>

        {location.pathname !== "/downloads" && <DownloadPanel />}
        <GalleryFilters open={filtersOpen} onClose={closeFilters} />
        <WallpaperPreview />
        <SearchOverlay />
        <Toaster />
      </div>
    </MotionConfig>
  );
}
