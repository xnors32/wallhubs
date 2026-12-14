import { useEffect, useMemo, useRef, useState } from "react";
import type { Wallpaper } from "@/types";
import { cn } from "@/lib/utils";
import { WallpaperTile } from "./WallpaperTile";

interface MasonryGridProps {
  wallpapers: Wallpaper[];
  className?: string;
}

function columnCountFor(width: number) {
  if (width >= 2100) return 6;
  if (width >= 1600) return 5;
  if (width >= 1040) return 4;
  if (width >= 680) return 3;
  return 2;
}

function useColumnCount() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(() =>
    typeof window === "undefined" ? 2 : columnCountFor(window.innerWidth),
  );

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setCount(columnCountFor(node.clientWidth)),
      );
    };

    update();
    // Track the grid's own width so columns follow the content area on large
    // windows instead of the raw viewport size.
    const observer = new ResizeObserver(update);
    observer.observe(node);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return { containerRef, count };
}

/**
 * Balanced masonry. Instead of CSS columns (which fill an entire column before
 * moving on and make the reading order feel random), each item is placed into
 * the currently shortest column. Heights are known up-front from the real
 * aspect ratio, so the layout never jumps while images decode.
 */
export function MasonryGrid({ wallpapers, className }: MasonryGridProps) {
  const { containerRef, count: columnCount } = useColumnCount();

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
    <div
      ref={containerRef}
      className={cn("flex items-start gap-3.5 sm:gap-4", className)}
    >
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
