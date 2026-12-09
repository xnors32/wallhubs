import type { Wallpaper } from "@/types";
import { cn } from "@/lib/utils";
import { WallpaperTile } from "./WallpaperTile";

interface MasonryGridProps {
  wallpapers: Wallpaper[];
  className?: string;
}

export function MasonryGrid({ wallpapers, className }: MasonryGridProps) {
  return (
    <div
      className={cn(
        "columns-2 gap-3.5 sm:gap-4 md:columns-3 xl:columns-[4] 2xl:columns-5",
        className,
      )}
    >
      {wallpapers.map((wallpaper, index) => (
        <WallpaperTile key={wallpaper.id} wallpaper={wallpaper} index={index} />
      ))}
    </div>
  );
}
