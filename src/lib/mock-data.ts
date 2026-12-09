import type {
  ProviderId,
  ProviderInfo,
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
  [1920, 1200],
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

const PROVIDER_CYCLE: ProviderId[] = [
  "wallhaven",
  "unsplash",
  "wallhaven",
  "pexels",
  "wallhaven",
  "pixabay",
  "wallhaven",
  "deviantart",
  "unsplash",
  "wallhaven",
];

function thumb(seed: string, width: number, height: number) {
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

export const MOCK_WALLPAPERS: Wallpaper[] = TITLES.map((title, index) => {
  const [width, height] = RESOLUTIONS[index % RESOLUTIONS.length];
  const category = CATEGORY_IDS[index % CATEGORY_IDS.length];
  const providerId = PROVIDER_CYCLE[index % PROVIDER_CYCLE.length];
  const seed = `wallflow-${String(index + 1).padStart(2, "0")}`;
  const thumbWidth = 760;
  const thumbHeight = Math.round((thumbWidth * height) / width);
  const previewWidth = 1400;
  const previewHeight = Math.round((previewWidth * height) / width);

  return {
    id: `${providerId}-${seed}`,
    providerId,
    title,
    description:
      "A quiet study in light and composition — collected from the open web and normalized for Wallflow.",
    thumbnailUrl: thumb(seed, thumbWidth, thumbHeight),
    previewUrl: thumb(seed, previewWidth, previewHeight),
    originalUrl: thumb(seed, width, height),
    width,
    height,
    fileSize: 2_400_000 + ((index * 7919) % 9_600_000),
    fileType: index % 5 === 0 ? "png" : "jpg",
    authorName: AUTHORS[index % AUTHORS.length],
    sourceUrl: `https://example.com/${providerId}/${seed}`,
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
  {
    id: "unsplash",
    name: "Unsplash",
    tagline: "Editorial photography",
    description:
      "High-resolution photography from a global community of independent creators.",
    accent: "from-[#f5f5f7] via-[#c9c8d3] to-[#777683]",
    glow: "rgba(245,245,247,0.22)",
    count: "3.4M+",
    categories: ["nature", "architecture", "minimal", "photography"],
  },
  {
    id: "pexels",
    name: "Pexels",
    tagline: "Everyday beauty",
    description: "Free stock photography and video with a warm, human point of view.",
    accent: "from-[#5eead4] via-[#2dd4bf] to-[#0f766e]",
    glow: "rgba(94,234,212,0.28)",
    count: "2.1M+",
    categories: ["nature", "photography", "architecture"],
  },
  {
    id: "pixabay",
    name: "Pixabay",
    tagline: "Everything, openly",
    description:
      "Photos, illustrations and vector art released under a generous open license.",
    accent: "from-[#f2c98a] via-[#f59e0b] to-[#b45309]",
    glow: "rgba(242,201,138,0.26)",
    count: "4.5M+",
    categories: ["abstract", "anime", "minimal"],
  },
  {
    id: "deviantart",
    name: "DeviantArt",
    tagline: "By artists, for artists",
    description:
      "A living gallery of digital art, illustration and character work from independent artists.",
    accent: "from-[#ff9bad] via-[#f472b6] to-[#a21caf]",
    glow: "rgba(255,155,173,0.28)",
    count: "900K+",
    categories: ["anime", "gaming", "abstract"],
  },
];

export const CATEGORIES: Array<{ id: string; label: string; seed: string }> = [
  { id: "all", label: "All", seed: "" },
  { id: "nature", label: "Nature", seed: "cat-nature" },
  { id: "minimal", label: "Minimal", seed: "cat-minimal" },
  { id: "abstract", label: "Abstract", seed: "cat-abstract" },
  { id: "architecture", label: "Architecture", seed: "cat-architecture" },
  { id: "gaming", label: "Gaming", seed: "cat-gaming" },
  { id: "anime", label: "Anime", seed: "cat-anime" },
  { id: "photography", label: "Photography", seed: "cat-photography" },
  { id: "space", label: "Space", seed: "cat-space" },
];

export const TRENDING_SEARCHES = [
  "ultrawide",
  "minimal dark",
  "cyberpunk",
  "mountain fog",
  "studio ghibli",
  "neon city",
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
  if (ratio > 1.62) return "16:9";
  if (ratio > 1.5) return "16:10";
  if (ratio > 1.2) return "4:3";
  if (ratio < 0.85) return "9:16";
  return "1:1";
}

export function mockSearch(query: SearchQuery): SearchResponse {
  const term = query.query?.trim().toLowerCase() ?? "";
  const hasProviderFilter = query.providers.length > 0;

  let items = MOCK_WALLPAPERS.filter((wallpaper) => {
    if (hasProviderFilter && !query.providers.includes(wallpaper.providerId)) return false;
    if (query.category && wallpaper.category !== query.category) return false;
    if (query.aspect && aspectBucket(wallpaper.width, wallpaper.height) !== query.aspect)
      return false;
    if (query.minWidth && wallpaper.width < query.minWidth) return false;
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
    items = [...items].sort((a, b) => hash(a.id) % 1000 - (hash(b.id) % 1000));
  } else if (query.sort === "random") {
    items = [...items].sort((a, b) => hash(a.id + "r") - hash(b.id + "r"));
  }

  const start = (query.page - 1) * query.perPage;
  const pageItems = items.slice(start, start + query.perPage);

  return {
    items: pageItems,
    page: query.page,
    hasMore: start + query.perPage < items.length,
    total: items.length,
  };
}

export function defaultDownloadDir() {
  return "C:\\Users\\Public\\Pictures\\Wallflow";
}
