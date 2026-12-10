import { useEffect, useMemo, useState } from "react";
import type { Wallpaper } from "@/types";
import { cn } from "@/lib/utils";
import { WallpaperTile } from "./WallpaperTile";

interface MasonryGridProps {
  wallpapers: Wallpaper[];
  className?: string;
}

function columnCountFor(width: number) {
  if (width >= 1536) return 5;
  if (width >= 1280) return 4;
  if (width >= 768) return 3;
  return 2;
}

function useColumnCount() {
  const [count, setCount] = useState(() =>
    typeof window === "undefined" ? 2 : columnCountFor(window.innerWidth),
  );

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCount(columnCountFor(window.innerWidth)));
    };

    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return count;
}

/**
 * Balanced masonry. Instead of CSS columns (which fill an entire column before
 * moving on and make the reading order feel random), each item is placed into
 * the currently shortest column. Heights are known up-front from the real
 * aspect ratio, so the layout never jumps while images decode.
 */
export function MasonryGrid({ wallpapers, className }: MasonryGridProps) {
  const columnCount = useColumnCount();

  const columns = useMemo(() => {
    const buckets = Array.from({ length: columnCount }, () => ({
      items: [] as Array<{ wallpaper: Wallpaper; index: number }>,
      height: 0,
    }));

    wallpapers.forEach((wallpaper, index) => {
      const target = buckets.reduce(
        (shortest, bucket) => (bucket.height < shortest.height ? bucket : shortest),
        buckets[0],
      );
      target.items.push({ wallpaper, index });
      // Relative height: 1 = square, plus a small gap allowance.
      target.height += wallpaper.height / wallpaper.width + 0.08;
    });

    return buckets.map((bucket) => bucket.items);
  }, [wallpapers, columnCount]);

  return (
    <div className={cn("flex items-start gap-3.5 sm:gap-4", className)}>
      {columns.map((column, columnIndex) => (
        <div
          key={columnIndex}
          className="flex min-w-0 flex-1 flex-col gap-3.5 sm:gap-4"
        >
          {column.map(({ wallpaper, index }) => (
            <WallpaperTile
              key={wallpaper.id}
              wallpaper={wallpaper}
              index={index}
              priority={index < 10}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
