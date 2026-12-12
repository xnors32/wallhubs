export type ProviderId = "wallhaven";

export type SortKey = "relevance" | "latest" | "popular" | "random";

export type DownloadStatus =
  | "queued"
  | "downloading"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled";

export interface Wallpaper {
  id: string;
  providerId: ProviderId;
  title: string;
  description?: string;
  thumbnailUrl: string;
  previewUrl: string;
  originalUrl: string;
  width: number;
  height: number;
  fileSize: number;
  fileType: "jpg" | "png" | "webp";
  authorName: string;
  sourceUrl: string;
  colors: string[];
  tags: string[];
  category: string;
}

export type Purity = "sfw" | "sketchy" | "nsfw";

export interface SearchQuery {
  query?: string;
  providers: ProviderId[];
  category?: string | null;
  sort: SortKey;
  aspect?: string | null;
  minWidth?: number | null;
  purity?: Purity[];
  /** Stable ordering seed for random sorting, so pages do not repeat. */
  seed?: string;
  apiKey?: string;
  page: number;
  perPage: number;
}

export interface SearchResponse {
  items: Wallpaper[];
  page: number;
  hasMore: boolean;
  total: number;
}

export interface DownloadTask {
  id: string;
  wallpaper: Wallpaper;
  status: DownloadStatus;
  downloadedBytes: number;
  totalBytes: number;
  speed: number;
  createdAt: number;
  completedAt?: number;
  error?: string;
  source?: "native" | "simulated";
  savedPath?: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  cover: string[];
  items: Wallpaper[];
  createdAt: number;
  updatedAt: number;
}

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  tagline: string;
  description: string;
  accent: string;
  glow: string;
  count: string;
  categories: string[];
}

export interface AppSettings {
  theme: "midnight" | "oled" | "graphite";
  downloadDir: string;
  filenameTemplate: string;
  maxConcurrent: number;
  duplicateHandling: "rename" | "skip" | "overwrite";
  verifyChecksums: boolean;
  cacheSizeMb: number;
  thumbnailMax: number;
  reduceMotion: boolean;
  confirmBeforeDownload: boolean;
  wallhavenApiKey: string;
  purity: Purity[];
}

export interface HistoryEntry {
  id: string;
  query: string;
  providers: ProviderId[];
  searchedAt: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: "default" | "success" | "error";
  image?: string;
}
