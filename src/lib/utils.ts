import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ProviderId, Wallpaper } from "@/types";
import { PROVIDERS } from "@/lib/mock-data";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 1) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  return `${value.toFixed(exponent === 0 ? 0 : decimals)} ${units[exponent]}`;
}

export function formatResolution(width: number, height: number) {
  return `${width} × ${height}`;
}

export function aspectRatio(width: number, height: number) {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height) || 1;
  const w = width / divisor;
  const h = height / divisor;
  if (w > 40 || h > 40) {
    return (width / height).toFixed(2);
  }
  return `${w}:${h}`;
}

export function formatRelativeTime(timestamp: number) {
  const diff = Date.now() - timestamp;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "just now";
  if (diff < hour) return `${Math.floor(diff / minute)}m ago`;
  if (diff < day) return `${Math.floor(diff / hour)}h ago`;
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function providerMeta(id: ProviderId) {
  return PROVIDERS.find((provider) => provider.id === id) ?? PROVIDERS[0];
}

/**
 * Provider-local id used in filenames and folder lookups. Wallhaven ids are
 * bare (`9oe8yd`) while bundled preview ids are namespaced
 * (`wallhaven-wallflow-01`), so only strip a real provider prefix.
 */
export function wallpaperFileId(wallpaper: Wallpaper) {
  const prefix = `${wallpaper.providerId}-`;
  return wallpaper.id.startsWith(prefix)
    ? wallpaper.id.slice(prefix.length)
    : wallpaper.id;
}

export function filenameFor(wallpaper: Wallpaper, template: string) {
  const ext = wallpaper.fileType || "jpg";
  const name = template
    .replaceAll("{provider}", wallpaper.providerId)
    .replaceAll("{wallpaper_id}", wallpaperFileId(wallpaper))
    .replaceAll("{title}", wallpaper.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"))
    .replaceAll("{width}", String(wallpaper.width))
    .replaceAll("{height}", String(wallpaper.height))
    .replaceAll("{ext}", ext)
    .replace(/\s+/g, "-");

  return template.includes("{ext}") ? name : `${name}.${ext}`;
}

export function pickAccent(colors: string[], fallback = "#97a7ff") {
  return colors[colors.length - 2] ?? colors[0] ?? fallback;
}
