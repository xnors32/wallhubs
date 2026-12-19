import type {
  ProviderInfo,
  Purity,
  SearchQuery,
  SearchResponse,
  Wallpaper,
} from "@/types";

const TITLES = [
  "Neon Reverie",
  "Silent Massif",
  "Paper Moons",
  "Glass District",
  "Ember Coast",
  "Low Orbit",
  "Velvet Static",
  "Northern Drift",
  "Cobalt Hours",
  "Afterglow",
  "Concrete Bloom",
  "Tidal Memory",
  "Copper Sky",
  "Night Transit",
  "Soft Collision",
  "Alpine Signal",
  "Violet Current",
  "Salt & Smoke",
  "Parallel Lines",
  "Distant Thunder",
  "Golden Hour, Interrupted",
  "Mosslight",
  "Empty Gallery",
  "Signal Lost",
  "Sea of Dust",
  "Pale Horizon",
  "Analog Dreams",
  "Fractured Light",
  "Quiet Machines",
  "Rain on Glass",
  "Neon Cathedral",
  "Terra Firma",
  "Blue Silence",
  "Wandering Star",
  "Carbon Bloom",
  "Late Summer",
  "Iron & Petal",
  "Fading Frequencies",
  "Cold Sun",
  "Paper Planes",
  "Lunar Tide",
  "Broken Symmetry",
  "Warm Static",
  "Edge of Morning",
  "Ghost Town",
  "Deep Field",
  "Slow Motion",
  "Ultramarine",
];

const AUTHORS = [
  "Mika Sato",
  "Elena Voss",
  "Arun Kapoor",
  "Noah Lindqvist",
  "Sofia Marín",
  "Theo Nakamura",
  "Imogen Blake",
  "Ravi Menon",
  "Lena Fischer",
  "Oscar Reyes",
  "Yara Haddad",
  "Jonas Vik",
];

const RESOLUTIONS: Array<[number, number]> = [
  [3840, 2160],
  [2560, 1440],
  [1920, 1080],
  [3440, 1440],
  [2560, 1600],
  [1440, 2560],
  [2880, 1800],
  [2560, 1920],
  [1080, 1920],
  [3840, 1600],
  [2560, 1080],
  [2160, 2160],
];

const CATEGORY_IDS = [
  "nature",
  "minimal",
  "abstract",
  "architecture",
  "gaming",
  "anime",
  "photography",
  "space",
];

const PALETTES: string[][] = [
  ["#111a33", "#2b3d78", "#7d90ff", "#d6ddff"],
  ["#241527", "#5c2f4e", "#c276a0", "#f6d5e2"],
  ["#0d2620", "#1f5b4e", "#63c2a7", "#d2f5e9"],
  ["#2a1b12", "#6c4426", "#e0a86a", "#ffe6c4"],
  ["#141418", "#3b3b48", "#9a9aad", "#f0f0f5"],
  ["#1a1024", "#472a6b", "#a078e0", "#e6d6ff"],
  ["#0c1c2b", "#1d4d70", "#5aa9d6", "#ccecff"],
  ["#2b1218", "#71283a", "#dd7389", "#ffd6de"],
];

const TAG_POOL: Record<string, string[]> = {
  nature: ["landscape", "mountains", "forest", "fog", "wilderness"],
  minimal: ["minimal", "negative space", "clean", "monochrome"],
  abstract: ["abstract", "gradient", "texture", "fluid"],
  architecture: ["architecture", "brutalist", "urban", "geometry"],
  gaming: ["gaming", "neon", "cyberpunk", "sci-fi"],
  anime: ["anime", "illustration", "character", "pastel"],
  photography: ["photography", "documentary", "film grain", "portrait"],
  space: ["space", "nebula", "stars", "cosmos"],
};

function thumb(seed: string, width: number, height: number) {
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

/**
 * The browser preview ships with a bundled Wallhaven-shaped catalogue so the
 * interface stays explorable without the Rust core. The native build calls the
 * real Wallhaven API (see src-tauri/src/lib.rs).
 */
export const MOCK_WALLPAPERS: Wallpaper[] = TITLES.map((title, index) => {
  const [width, height] = RESOLUTIONS[index % RESOLUTIONS.length];
  const category = CATEGORY_IDS[index % CATEGORY_IDS.length];
  const seed = `wallflow-${String(index + 1).padStart(2, "0")}`;
  const thumbWidth = 640;
  const thumbHeight = Math.round((thumbWidth * height) / width);
  const previewWidth = 1200;
  const previewHeight = Math.round((previewWidth * height) / width);

  return {
    id: `wallhaven-${seed}`,
    providerId: "wallhaven",
    title,
    description:
      "A quiet study in light and composition — pulled from Wallhaven and normalized for Wallflow.",
    thumbnailUrl: thumb(seed, thumbWidth, thumbHeight),
    previewUrl: thumb(seed, previewWidth, previewHeight),
    originalUrl: thumb(seed, width, height),
    width,
    height,
    fileSize: 2_400_000 + ((index * 7919) % 9_600_000),
    fileType: index % 5 === 0 ? "png" : "jpg",
    authorName: AUTHORS[index % AUTHORS.length],
    sourceUrl: `https://wallhaven.cc/search?q=${encodeURIComponent(title)}`,
    colors: PALETTES[index % PALETTES.length],
    tags: TAG_POOL[category].slice(0, 3),
    category,
  };
});

export const FEATURED_WALLPAPERS: Wallpaper[] = [
  MOCK_WALLPAPERS[3],
  MOCK_WALLPAPERS[16],
  MOCK_WALLPAPERS[27],
];

export const PROVIDERS: ProviderInfo[] = [
  {
    id: "wallhaven",
    name: "Wallhaven",
    tagline: "The deep archive",
    description:
      "Millions of community-curated wallpapers across anime, gaming, abstract and photography.",
    accent: "from-[#8b9cff] via-[#a78bfa] to-[#5eead4]",
    glow: "rgba(139,156,255,0.35)",
    count: "1.2M+",
    categories: ["anime", "gaming", "abstract", "photography"],
  },
];

export const CATEGORIES: Array<{ id: string; label: string; seed: string }> = [
  { id: "all",          label: "All",           seed: "" },
  // ── Wallhaven native categories ──────────────────────────────────────────
  { id: "anime",        label: "Anime",          seed: "cat-anime" },
  { id: "people",       label: "People",         seed: "cat-people" },
  // ── Mood / tag searches sent as q= to Wallhaven general category ─────────
  { id: "nature",       label: "Nature",         seed: "cat-nature" },
  { id: "landscape",    label: "Landscape",      seed: "cat-landscape" },
  { id: "space",        label: "Space",          seed: "cat-space" },
  { id: "abstract",     label: "Abstract",       seed: "cat-abstract" },
  { id: "minimal",      label: "Minimal",        seed: "cat-minimal" },
  { id: "dark",         label: "Dark",           seed: "cat-dark" },
  { id: "cyberpunk",    label: "Cyberpunk",      seed: "cat-cyberpunk" },
  { id: "gaming",       label: "Gaming",         seed: "cat-gaming" },
  { id: "cars",         label: "Cars",           seed: "cat-cars" },
  { id: "architecture", label: "Architecture",   seed: "cat-architecture" },
  { id: "photography",  label: "Photography",    seed: "cat-photography" },
  { id: "forest",       label: "Forest",         seed: "cat-forest" },
  { id: "ocean",        label: "Ocean",          seed: "cat-ocean" },
  { id: "mountains",    label: "Mountains",      seed: "cat-mountains" },
  { id: "city",         label: "City",           seed: "cat-city" },
  { id: "neon",         label: "Neon",           seed: "cat-neon" },
  { id: "flowers",      label: "Flowers",        seed: "cat-flowers" },
  { id: "animals",      label: "Animals",        seed: "cat-animals" },
  { id: "fantasy",      label: "Fantasy",        seed: "cat-fantasy" },
  { id: "scifi",        label: "Sci-Fi",         seed: "cat-scifi" },
  { id: "retro",        label: "Retro",          seed: "cat-retro" },
  { id: "aesthetic",    label: "Aesthetic",      seed: "cat-aesthetic" },
  { id: "lofi",         label: "Lo-Fi",          seed: "cat-lofi" },
];

export const TRENDING_SEARCHES = [
  "ultrawide",
  "minimal dark",
  "cyberpunk city",
  "mountain fog",
  "anime landscape",
  "neon lights",
  "lo-fi",
  "aesthetic",
  "cars 4k",
  "deep space",
];

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) >>> 0;
  }
  return h;
}

function aspectBucket(width: number, height: number) {
  const ratio = width / height;
  if (ratio > 2.1) return "21:9";
  if (ratio > 1.7) return "16:9";
  if (ratio > 1.5) return "16:10";
  if (ratio > 1.2) return "4:3";
  if (ratio < 0.85) return "9:16";
  return "1:1";
}

/** Deterministic mock purity so the purity filter is demonstrable in preview. */
function mockPurity(id: string) {
  return hash(id) % 9 === 0 ? "sketchy" : "sfw";
}

export function mockSearch(query: SearchQuery): SearchResponse {
  const term = query.query?.trim().toLowerCase() ?? "";
  const purities: Purity[] = query.purity?.length ? query.purity : ["sfw"];

  let items = MOCK_WALLPAPERS.filter((wallpaper) => {
    if (query.category && wallpaper.category !== query.category) return false;
    if (query.aspect && aspectBucket(wallpaper.width, wallpaper.height) !== query.aspect)
      return false;
    if (query.minWidth && wallpaper.width < query.minWidth) return false;
    if (!purities.includes(mockPurity(wallpaper.id) as Purity))
      return false;
    if (!term) return true;
    const haystack = [
      wallpaper.title,
      wallpaper.authorName,
      wallpaper.category,
      ...wallpaper.tags,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(term);
  });

  if (query.sort === "latest") {
    items = [...items].sort((a, b) => hash(b.id) - hash(a.id));
  } else if (query.sort === "popular") {
    items = [...items].sort((a, b) => (hash(a.id) % 1000) - (hash(b.id) % 1000));
  } else if (query.sort === "random") {
    // Seeded ordering keeps page 2+ consistent with page 1 (no repeats).
    const seed = query.seed ?? "wallflow";
    items = [...items].sort(
      (a, b) => hash(seed + a.id) - hash(seed + b.id),
    );
  }

  const perPage = query.perPage > 0 ? query.perPage : 24;
  const start = (Math.max(query.page, 1) - 1) * perPage;
  const pageItems = items.slice(start, start + perPage);

  return {
    items: pageItems,
    page: Math.max(query.page, 1),
    hasMore: start + perPage < items.length,
    total: items.length,
  };
}

export function isWindowsPlatform() {
  if (typeof navigator === "undefined") return false;
  return /Win/i.test(navigator.platform || navigator.userAgent);
}

export function defaultDownloadDir() {
  if (isWindowsPlatform()) {
    return "C:\\Users\\Public\\Pictures\\Wallflow";
  }
  return "~/Pictures/Wallflow";
}
