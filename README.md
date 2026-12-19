# Wallflow — Wallhaven Wallpaper Downloader

> A modern, immersive desktop application for discovering, previewing, organizing, and downloading wallpapers from Wallhaven.

<p align="center">
  **Discover wallpapers. Download effortlessly.**
</p>

---

## 1. Project Overview

**Wallflow** is a Wallhaven-focused wallpaper discovery and downloader application designed for Windows 10/11 and Linux.

The application brings the Wallhaven archive into one unified desktop experience. Users can search, browse, preview, organize, and download wallpapers without manually opening the website or downloading images one by one.

Unlike traditional desktop applications, Wallflow uses an immersive, gallery-first interface without a permanent sidebar.

### Main Objectives

- Integrate the Wallhaven archive into one application.
- Provide unified search across the archive.
- Deliver a modern, immersive browsing experience.
- Support individual and bulk wallpaper downloads.
- Organize downloaded wallpapers locally.
- Keep the provider layer extensible for future sources.
- Remain lightweight and avoid unnecessary background services.

### Target Platform

| Platform | Priority |
|---|---|
| Windows 10 | Primary |
| Windows 11 | Primary |
| Linux (x86_64) | Supported |
| macOS | Future |

### Project Principles

1. Gallery-first interface.
2. No permanent sidebar.
3. Modular provider architecture.
4. Local-first data management.
5. Efficient image loading and caching.
6. Reliable download management.
7. Respect source API policies and image licensing.

---

## 2. Supported Wallpaper Source

Wallflow ships with a single, first-class provider: **Wallhaven**.

| Provider | Content | Integration |
|---|---|---|
| Wallhaven | Anime, photography, gaming, digital art | Official API |

The provider layer stays modular so additional sources can be added later without changing the UI contract.

### Provider Documentation

- Wallhaven: https://wallhaven.cc/help/api

### Provider Requirements

Every provider should implement a standardized interface.

Responsibilities:

- Search wallpapers.
- Retrieve wallpaper details.
- Retrieve thumbnail URLs.
- Retrieve original image URLs.
- Provide available metadata.
- Handle pagination.
- Handle API authentication.
- Handle rate limits.
- Handle provider-specific errors.

Provider capabilities must be explicitly declared. Not every provider supports identical filters, sorting, or image-resolution options.

---

## 3. Technology Stack

### Desktop Framework

| Technology | Purpose |
|---|---|
| Tauri 2 | Desktop application framework |
| Rust | Backend and application core |
| React | Frontend UI |
| TypeScript | Type safety |
| Vite | Frontend build tooling |

### Frontend

| Technology | Purpose |
|---|---|
| React | UI components |
| TypeScript | Application logic |
| Tailwind CSS | Styling |
| shadcn/ui | UI primitives where appropriate |
| Framer Motion | UI animations |
| TanStack Query | Server state and caching |
| Zustand | Client-side state |
| React Virtual | Virtualized gallery |

### Backend

| Technology | Purpose |
|---|---|
| Rust | Core application |
| Tokio | Async runtime |
| Reqwest | HTTP requests |
| Serde | Serialization |
| SQLx | Database access |
| SQLite | Local database |
| Image | Image processing |
| UUID | Unique identifiers |
| Tracing | Logging |

### Development Tools

- Rust toolchain (stable)
- Node.js 20+
- pnpm 12+
- Tauri CLI
- Git
- Visual Studio C++ Build Tools (Windows)

---

## 4. Application Architecture

Wallflow follows a modular architecture that separates the user interface, application services, provider integrations, and local storage.

### Architecture Overview

```text
┌────────────────────────────────────────────┐
│                 FRONTEND                   │
│                                            │
│  React + TypeScript                        │
│                                            │
│  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Navigation  │  │ Wallpaper Gallery   │  │
│  ├─────────────┤  ├─────────────────────┤  │
│  │ Search      │  │ Preview             │  │
│  ├─────────────┤  ├─────────────────────┤  │
│  │ Collections │  │ Download Manager    │  │
│  └─────────────┘  └─────────────────────┘  │
└───────────────────┬────────────────────────┘
                    │ Tauri IPC
┌───────────────────▼────────────────────────┐
│                RUST CORE                   │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │ Application Services                 │  │
│  │                                      │  │
│  │ Search Engine                        │  │
│  │ Download Manager                     │  │
│  │ Cache Manager                        │  │
│  │ Favorites Manager                    │  │
│  │ Collection Manager                   │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │ Provider Layer                       │  │
│  │                                      │  │
│  │ Wallhaven                            │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │ Storage Layer                        │  │
│  │                                      │  │
│  │ SQLite                               │  │
│  │ Image Cache                          │  │
│  │ Downloaded Files                     │  │
│  └──────────────────────────────────────┘  │
└────────────────────────────────────────────┘
                    │
             External APIs
```

### Architectural Rules

- Frontend must not directly implement provider API logic.
- All provider requests should pass through Rust.
- Provider implementations must remain independent.
- UI components must not depend on provider-specific response structures.
- Application services should operate on normalized wallpaper models.
- Download operations should be independent from the search interface.
- Database access should be centralized.

---

## 5. UI/UX Design System

### Design Direction

**Immersive Gallery / Editorial / Modern Desktop**

The interface should prioritize wallpaper images rather than traditional application navigation.

Design references:

- Unsplash
- Pinterest
- Are.na
- Modern macOS applications
- Digital art discovery platforms

### Design Principles

- No permanent sidebar.
- No traditional admin dashboard.
- No excessive card containers.
- No unnecessary borders.
- Large visual content.
- Minimal navigation.
- Floating controls.
- Smooth transitions.
- Consistent spacing.
- Dark mode as default.

### 5.1 Main Navigation

Use a full-width top navigation bar instead of a sidebar.

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  [LOGO]     Discover   Explore   Collections   Downloads │
│                                            [Settings]    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Navigation items:

| Item | Function |
|---|---|
| Discover | Main wallpaper discovery page |
| Explore | Browse providers and categories |
| Collections | Personal wallpaper collections |
| Downloads | Download history and queue |
| Settings | Application configuration |

Navigation behavior:

- Full-width bar pinned to the top with an opaque background, so the gallery scrolls underneath it.
- Hosts the global **Filters** and **Select** controls while Discover is open.
- Compact layout.
- Smooth hover and active states.
- Responsive behavior for different window sizes.

### 5.2 Discover Page

The main application screen.

Components:

- Persistent top navigation.
- Category chips.
- Provider selector.
- Featured wallpapers.
- Random picks section (a fresh shuffle every visit).
- Masonry wallpaper gallery.
- Filters and Select controls live in the navbar.
- Filter state is persisted and restored on the next launch.

Example:

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  WALLFLOW        Discover   Explore   Collections        │
│                                                          │
│               Search wallpapers...                       │
│                                                          │
│  All   Anime   Nature   Gaming   Abstract   Minimal       │
│                                                          │
│  Featured                                             →   │
│  ┌─────────────────────┐ ┌────────────────────────────┐   │
│  │                     │ │                            │   │
│  │   FEATURED IMAGE    │ │      FEATURED IMAGE       │   │
│  │                     │ │                            │   │
│  └─────────────────────┘ └────────────────────────────┘   │
│                                                          │
│  Random picks                                            │
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│  │          │ │          │ │          │ │          │     │
│  │  IMAGE   │ │  IMAGE   │ │  IMAGE   │ │  IMAGE   │     │
│  │          │ │          │ │          │ │          │     │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘     │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### 5.3 Global Search

One global search field for the Wallhaven archive. Reachable from any screen via the navbar or `Ctrl/Cmd + K`.

Features:

- Search the Wallhaven archive.
- Quick access to recent searches and trending terms.
- Search suggestions from local favorites and collections.
- Recent searches.
- Search history.
- Search filters.
- Search result pagination.

Search options:

| Filter | Description |
|---|---|
| Source | Wallhaven only |
| Resolution | Minimum width and height |
| Aspect Ratio | 16:9, 16:10, 21:9, 4:3, etc. |
| Category | Anime, people, nature, etc. |
| Purity | SFW, Sketchy or NSFW — set once in Settings |
| Sorting | Relevance, date, popularity |
| Color | Dominant color where supported |

Provider-specific filters should only appear when supported by that provider.

### 5.4 Wallpaper Gallery

The gallery is the most important component.

Features:

- Masonry layout.
- Variable image heights.
- Lazy loading.
- Virtualized rendering.
- Thumbnail caching.
- Infinite scrolling.
- Multi-select.
- Hover actions.
- Favorite button.
- Quick download.
- Resolution information.

Hover interactions:

```text
┌─────────────────────────────┐
│                             │
│                             │
│        WALLPAPER IMAGE      │
│                             │
│                             │
│                             │
│  ♥                     ↓    │
│                             │
└─────────────────────────────┘
```

Avoid placing excessive information over the images.

### 5.5 Wallpaper Preview

Open a dedicated immersive preview overlay.

Features:

- Large, high-resolution (1080p+) preview loaded from the original file.
- Original resolution information.
- Image dimensions.
- File format.
- File size.
- Source provider.
- Author information where available.
- Favorite action.
- Download action.
- Open original source page.

Download options:

- Original resolution.
- Available alternative resolutions.
- Custom destination folder.
- Custom filename.

### 5.6 Download Manager

Download manager should use a floating bottom panel or dedicated overlay.

Features:

- Active downloads.
- Queued downloads.
- Download progress.
- Download speed.
- File size.
- Pause.
- Resume.
- Cancel.
- Retry.
- Open downloaded file.
- Open download folder.
- Bulk download.

Downloads should continue when the user navigates between application pages.

### 5.7 Collections

Users can organize wallpapers into custom collections.

Examples:

- Anime
- Nature
- Gaming
- Desktop Setup
- Minimalist
- Favorites

Features:

- Create collection.
- Rename collection.
- Delete collection.
- Add wallpaper.
- Remove wallpaper.
- Multi-select.
- Collection cover image.

### 5.8 Settings

Settings should use a clean settings page or floating modal, not a permanent sidebar.

Sections:

**General**
- Application theme.
- Language.
- Startup behavior.
- Default window size.

**Downloads**
- Default download directory.
- Filename format.
- Maximum concurrent downloads.
- Duplicate handling.
- Automatic file verification.

**Providers**
- Enable or disable sources.
- API configuration.
- Content purity (SFW, Sketchy, NSFW) — configured once and applied to every search.
- Authentication status.
- Provider-specific settings.

**Performance**
- Image cache size.
- Maximum thumbnail dimensions.
- Concurrent image requests.
- Cache cleanup.

**Advanced**
- Logging.
- Database location.
- Export configuration.
- Reset application settings.

---

## 6. Core Features

### Phase 1: Essential Features

- [ ] Multi-provider integration.
- [x] Global search.
- [ ] Provider selection.
- [x] Wallpaper gallery.
- [x] Wallpaper preview.
- [x] Wallpaper details.
- [x] Single download.
- [x] Bulk download.
- [x] Download queue.
- [x] Download progress.
- [x] Download history.
- [x] Favorite wallpapers.
- [ ] Local SQLite database.

### Phase 2: Advanced Features

- [x] Masonry gallery optimization.
- [x] Infinite scrolling.
- [ ] Image caching.
- [x] Advanced search filters.
- [x] Collections.
- [x] Download folder duplicate check (filename + wallpaper id).
- [ ] Duplicate detection by content hash.
- [ ] Download resume after restart.
- [x] Download retry.
- [x] Multi-select gallery.
- [x] Custom filename templates.
- [x] Search history.
- [x] Recently viewed wallpapers.

### Phase 3: Additional Features

- [ ] Wallpaper metadata editor.
- [ ] Similar wallpaper discovery.
- [ ] Dominant color filtering.
- [ ] Export collections.
- [ ] Import local wallpapers.
- [ ] Local image browser.
- [ ] Custom provider plugin support.
- [ ] Optional wallpaper metadata backup.

---

## 7. Provider System

### Provider Interface

All providers should implement a common abstraction.

Conceptual Rust interface:

```rust
#[async_trait]
pub trait WallpaperProvider: Send + Sync {
    fn id(&self) -> &'static str;

    fn name(&self) -> &'static str;

    fn capabilities(&self) -> ProviderCapabilities;

    async fn search(
        &self,
        query: SearchQuery,
    ) -> Result<SearchResponse, ProviderError>;

    async fn get_details(
        &self,
        id: &str,
    ) -> Result<WallpaperDetails, ProviderError>;
}
```

The interface may be extended for provider-specific operations.

### Provider Capabilities

```rust
pub struct ProviderCapabilities {
    pub search: bool,
    pub pagination: bool,
    pub sorting: bool,
    pub resolution_filter: bool,
    pub category_filter: bool,
    pub color_filter: bool,
    pub favorites: bool,
    pub author_metadata: bool,
    pub original_download: bool,
}
```

### Provider Registration

Providers should be registered through a central registry.

```text
ProviderRegistry
    ├── WallhavenProvider
    ├── UnsplashProvider
    ├── PexelsProvider
    ├── PixabayProvider
    └── DeviantArtProvider
```

This makes future integrations easier.

### Unified Search

When searching globally:

1. Receive the search query.
2. Determine enabled providers.
3. Validate provider capabilities.
4. Dispatch provider requests concurrently.
5. Normalize returned data.
6. Merge results.
7. Handle provider-specific failures independently.
8. Return paginated results to the frontend.

One failed provider must not prevent other providers from returning results.

Use provider-specific pagination internally. Global pagination should not assume that all sources share the same page structure.

---

## 8. Data Models

### Wallpaper

```rust
pub struct Wallpaper {
    pub id: String,
    pub provider_id: String,

    pub title: Option<String>,
    pub description: Option<String>,

    pub thumbnail_url: String,
    pub preview_url: Option<String>,
    pub original_url: String,

    pub width: Option<u32>,
    pub height: Option<u32>,

    pub file_size: Option<u64>,
    pub file_type: Option<String>,

    pub author_name: Option<String>,
    pub source_url: Option<String>,

    pub colors: Vec<String>,
    pub tags: Vec<String>,
}
```

### Search Query

```rust
pub struct SearchQuery {
    pub query: Option<String>,

    pub providers: Vec<String>,

    pub page: Option<u32>,

    pub sort: Option<String>,

    pub min_width: Option<u32>,
    pub min_height: Option<u32>,

    pub aspect_ratio: Option<String>,

    pub categories: Vec<String>,
    pub tags: Vec<String>,
}
```

### Download Task

```rust
pub struct DownloadTask {
    pub id: String,
    pub wallpaper_id: String,
    pub provider_id: String,

    pub url: String,
    pub destination: String,

    pub status: DownloadStatus,

    pub downloaded_bytes: u64,
    pub total_bytes: Option<u64>,

    pub error: Option<String>,
}
```

### Download Status

```rust
pub enum DownloadStatus {
    Queued,
    Downloading,
    Paused,
    Completed,
    Failed,
    Cancelled,
}
```

---

## 9. Database Design

Use SQLite for local application data.

### Tables

#### providers

| Column | Type |
|---|---|
| id | TEXT PRIMARY KEY |
| name | TEXT |
| enabled | BOOLEAN |
| created_at | DATETIME |

#### favorites

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| provider_id | TEXT |
| wallpaper_id | TEXT |
| created_at | DATETIME |

Use a composite unique constraint on provider_id and wallpaper_id.

#### collections

| Column | Type |
|---|---|
| id | TEXT PRIMARY KEY |
| name | TEXT |
| description | TEXT |
| cover_image | TEXT |
| created_at | DATETIME |
| updated_at | DATETIME |

#### collection_items

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| collection_id | TEXT |
| provider_id | TEXT |
| wallpaper_id | TEXT |
| added_at | DATETIME |

#### downloads

| Column | Type |
|---|---|
| id | TEXT PRIMARY KEY |
| provider_id | TEXT |
| wallpaper_id | TEXT |
| source_url | TEXT |
| file_path | TEXT |
| status | TEXT |
| file_size | INTEGER |
| created_at | DATETIME |
| completed_at | DATETIME |

#### search_history

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| query | TEXT |
| providers | TEXT |
| searched_at | DATETIME |

#### settings

| Column | Type |
|---|---|
| key | TEXT PRIMARY KEY |
| value | TEXT |

### Database Requirements

- Use migrations.
- Add appropriate indexes.
- Prevent duplicate favorites.
- Maintain referential integrity.
- Handle interrupted downloads.
- Store only necessary metadata.
- Avoid storing API secrets in plain-text settings.

---

## 10. Download Manager Architecture

The download manager is an independent application service.

### Download Lifecycle

```text
User Selects Wallpaper
          |
          v
Validate Download URL
          |
          v
Create Download Task
          |
          v
Add to Queue
          |
          v
Check Concurrent Limit
          |
          v
Start HTTP Download
          |
          v
Write Temporary File
          |
          v
Verify Download
          |
          v
Rename to Final File
          |
          v
Update Database
          |
          v
Notify Frontend
```

### Requirements

- Configurable concurrency.
- Stream downloads to disk.
- Avoid loading entire images into RAM.
- Progress reporting.
- Pause and resume when supported by the server.
- Retry failed downloads.
- Cancellation support.
- Temporary file cleanup.
- Filename conflict handling.
- File integrity verification.
- Safe destination validation.

### Filename Template

Example:

```text
{provider}_{wallpaper_id}_{width}x{height}.{ext}
```

Example output:

```text
wallhaven_abc123_3840x2160.jpg
```

### Duplicate Detection

Support several methods:

1. Existing filename and wallpaper-id detection inside the configured folder.
2. File size comparison.
3. Optional SHA-256 verification.
4. Optional perceptual image hashing for visually similar images.

Do not assume identical file sizes mean identical images.

---

## 11. Image Cache System

Image caching is important because the gallery may contain hundreds or thousands of images.

### Cache Types

| Cache | Purpose |
|---|---|
| Thumbnail cache | Gallery images |
| Preview cache | Larger preview images |
| Metadata cache | Wallpaper details |
| HTTP cache | Reusable provider responses |

### Requirements

- Lazy image loading.
- Cache expiration.
- Configurable cache size.
- Cache cleanup.
- Avoid duplicate requests.
- Placeholder while loading.
- Retry failed image requests.
- Preserve aspect ratio.

### Cache Strategy

```text
Request Image
     |
     v
Check Local Cache
     |
  ┌──┴───┐
  |      |
Found   Missing
  |      |
Load    Fetch Remote
  |      |
  |   Save Cache
  |      |
  └──┬───┘
     |
Display Image
```

---

## 12. Tauri Backend Commands

Frontend and backend communication should use Tauri commands.

Suggested commands:

### Search

```text
search_wallpapers
search_provider
get_wallpaper_details
get_available_providers
get_provider_capabilities
```

### Downloads

```text
download_wallpaper
download_multiple
get_download_queue
pause_download
resume_download
cancel_download
retry_download
remove_download_task
open_download_directory
```

### Favorites

```text
add_favorite
remove_favorite
get_favorites
```

### Collections

```text
create_collection
update_collection
delete_collection
get_collections
add_to_collection
remove_from_collection
```

### Settings

```text
get_settings
update_settings
clear_cache
get_storage_usage
```

### Events

Use Tauri events for real-time updates:

```text
download:started
download:progress
download:completed
download:failed
download:paused
search:completed
provider:error
```

Use strongly typed event payloads.

---

## 13. Project Structure

Recommended monorepo structure:

```text
wallflow/
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   │
│   ├── components/
│   │   ├── navigation/
│   │   │   ├── FloatingNavigation.tsx
│   │   │   └── NavigationItem.tsx
│   │   │
│   │   ├── gallery/
│   │   │   ├── WallpaperGallery.tsx
│   │   │   ├── WallpaperTile.tsx
│   │   │   ├── MasonryGrid.tsx
│   │   │   └── GalleryFilters.tsx
│   │   │
│   │   ├── preview/
│   │   │   ├── WallpaperPreview.tsx
│   │   │   └── WallpaperDetails.tsx
│   │   │
│   │   ├── downloads/
│   │   │   ├── DownloadPanel.tsx
│   │   │   ├── DownloadItem.tsx
│   │   │   └── DownloadProgress.tsx
│   │   │
│   │   ├── search/
│   │   │   ├── GlobalSearch.tsx
│   │   │   └── SearchSuggestions.tsx
│   │   │
│   │   └── ui/
│   │
│   ├── pages/
│   │   ├── Discover.tsx
│   │   ├── Explore.tsx
│   │   ├── Collections.tsx
│   │   ├── Downloads.tsx
│   │   └── Settings.tsx
│   │
│   ├── hooks/
│   ├── stores/
│   ├── services/
│   ├── types/
│   ├── utils/
│   └── styles/
│
├── src-tauri/
│   ├── src/
│   │   ├── main.rs
│   │   ├── lib.rs
│   │   │
│   │   ├── commands/
│   │   │   ├── search.rs
│   │   │   ├── download.rs
│   │   │   ├── favorites.rs
│   │   │   ├── collections.rs
│   │   │   └── settings.rs
│   │   │
│   │   ├── providers/
│   │   │   ├── mod.rs
│   │   │   ├── traits.rs
│   │   │   ├── registry.rs
│   │   │   ├── wallhaven.rs
│   │   │   ├── unsplash.rs
│   │   │   ├── pexels.rs
│   │   │   ├── pixabay.rs
│   │   │   └── deviantart.rs
│   │   │
│   │   ├── services/
│   │   │   ├── search_service.rs
│   │   │   ├── download_service.rs
│   │   │   ├── cache_service.rs
│   │   │   └── image_service.rs
│   │   │
│   │   ├── database/
│   │   │   ├── mod.rs
│   │   │   ├── migrations/
│   │   │   └── repositories/
│   │   │
│   │   ├── models/
│   │   │   ├── wallpaper.rs
│   │   │   ├── download.rs
│   │   │   └── search.rs
│   │   │
│   │   ├── errors/
│   │   └── utils/
│   │
│   ├── capabilities/
│   ├── icons/
│   ├── Cargo.toml
│   └── tauri.conf.json
│
├── public/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── PROVIDERS.md
│   ├── DATABASE.md
│   └── UI_DESIGN.md
│
├── tests/
│   ├── frontend/
│   └── integration/
│
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── vite.config.ts
├── README.md
└── LICENSE
```

---

## 14. Security and Privacy

Security requirements:

- Never expose private API credentials in frontend code.
- Use environment variables for development credentials.
- Use secure storage for user-provided API credentials.
- Validate all download destinations.
- Restrict Tauri capabilities to necessary permissions.
- Validate provider URLs.
- Avoid arbitrary file execution.
- Handle untrusted metadata safely.
- Use HTTPS where supported.
- Do not collect unnecessary user information.

### API Credential Management

Different providers may have different authentication requirements.

The application should support:

- Public endpoints where permitted.
- API keys.
- OAuth authentication where required.
- Provider-specific authentication configuration.

For production distribution, avoid shipping reusable private API secrets in the executable. Use provider-approved public credentials or an appropriate backend service when necessary.

### Copyright and Licensing

- Preserve attribution where required.
- Respect provider licensing terms.
- Do not bypass access restrictions.
- Do not scrape websites when prohibited by their terms.
- Clearly identify the original content source.
- Do not redistribute downloaded content as Wallflow-owned content.

---

## 15. Performance Requirements

The application should remain responsive while loading large galleries.

### Targets

| Area | Goal |
|---|---|
| Application startup | Fast startup |
| Gallery | Virtualized rendering |
| Image loading | Lazy loading |
| Search | Concurrent provider requests |
| Downloads | Configurable concurrency |
| Memory | Avoid unnecessary full-resolution image loading |
| Database | Indexed queries |
| UI | Smooth transitions |
| Caching | Reuse previously loaded images |

These are design targets, not guaranteed benchmarks. Actual performance should be measured on supported hardware.

### Optimization Strategy

- Virtual scrolling.
- Thumbnail-first rendering.
- Image request deduplication.
- Asynchronous database operations.
- Background downloads.
- Debounced search.
- Request cancellation.
- Cache eviction policies.
- Avoid unnecessary React re-renders.

---

## 16. Testing Strategy

### Unit Tests

- Provider response normalization.
- Search query validation.
- Filename generation.
- Download state transitions.
- Cache management.
- Database repositories.

### Integration Tests

- Provider API integration.
- Global search.
- Pagination.
- Download lifecycle.
- Database persistence.
- Interrupted download recovery.

### UI Tests

- Navigation.
- Gallery rendering.
- Search interactions.
- Preview overlay.
- Multi-select.
- Download manager.
- Settings.

### Manual Testing

Test at least:

- Different screen resolutions.
- Window resizing.
- Slow internet.
- Failed API requests.
- Large image downloads.
- Interrupted connections.
- Empty search results.
- Disabled providers.
- Invalid API credentials.

---

## 17. Development Roadmap

### Phase 1 — Foundation

- [x] Initialize Tauri 2 project.
- [x] Configure React and TypeScript.
- [x] Set up Tailwind CSS.
- [x] Establish application design system.
- [x] Implement top navigation.
- [x] Build basic gallery layout.
- [ ] Configure SQLite. (current builds persist locally through the webview)
- [x] Create normalized wallpaper models.

**Deliverable:** Working desktop application shell.

### Phase 2 — Wallhaven Integration

- [x] Implement Wallhaven provider.
- [x] Configure API key.
- [x] Implement search.
- [x] Implement filters.
- [x] Implement pagination.
- [x] Implement wallpaper details.
- [x] Load thumbnails.
- [x] Implement preview.

**Deliverable:** Functional Wallhaven wallpaper browser.

### Phase 3 — Download System

- [x] Implement download manager.
- [x] Implement download queue.
- [x] Implement progress events.
- [x] Implement pause and resume where supported.
- [x] Implement retry.
- [x] Implement bulk download.
- [x] Implement download history.
- [x] Implement duplicate handling.

**Deliverable:** Complete local wallpaper downloader.

### Phase 4 — Additional Providers

Wallhaven is the only provider in the current release. This phase stays optional.

- [ ] Unsplash integration.
- [ ] Pexels integration.
- [ ] Pixabay integration.
- [ ] DeviantArt integration.
- [ ] Provider registry.
- [ ] Unified search.
- [ ] Provider-specific filters.
- [ ] Error isolation.

**Deliverable:** Multi-source wallpaper application.

### Phase 5 — Personalization

- [x] Favorites.
- [x] Collections.
- [x] Search history.
- [x] Recent wallpapers.
- [x] Custom download directory.
- [x] Advanced settings.
- [ ] Cache management.

**Deliverable:** Complete wallpaper management experience.

### Phase 6 — Optimization and Release

- [ ] Optimize image caching.
- [ ] Optimize gallery rendering.
- [ ] Security review.
- [ ] Integration tests.
- [x] Windows packaging.
- [x] Linux packaging (AppImage, DEB, RPM).
- [x] Installer generation.
- [ ] Portable build evaluation.
- [x] Release documentation and CI release workflow.

**Deliverable:** First stable Windows release.

---

## 18. Application Distribution

### Windows Distribution

Supported packaging formats:

| Format | Purpose |
|---|---|
| MSI | Windows installer |
| NSIS EXE | Traditional installer |
| Portable ZIP | Extract and run |

Releases are built and published automatically on every push to `master` — see
[RELEASING.md](RELEASING.md) for the full flow and how to rebuild a release.

### Linux Distribution

Every release includes Linux x86_64 packages built on Ubuntu 22.04 for broad
glibc compatibility:

| Format | Purpose |
|---|---|
| AppImage | Universal portable package, works across Linux distributions |
| DEB | Debian, Ubuntu, Linux Mint, Pop!_OS |
| RPM | Fedora, RHEL, openSUSE |

**Universal install (any distro, no root):**

```bash
curl -fsSL https://raw.githubusercontent.com/xnors32/wallhubs/master/scripts/install-linux.sh | bash
```

The script downloads the latest AppImage to `~/.local/bin/wallflow.AppImage`,
adds a desktop launcher and icon, and supports `--uninstall`.

**Manual install:**

```bash
# AppImage (portable)
chmod +x Wallflow_*.AppImage
./Wallflow_*.AppImage

# Debian / Ubuntu
sudo apt install ./Wallflow_*_amd64.deb

# Fedora / RHEL
sudo dnf install ./Wallflow-*.x86_64.rpm
```

Wallflow needs **WebKitGTK 4.1** at runtime. Install it if your distro does not
ship it by default:

```bash
sudo apt install libwebkit2gtk-4.1-0      # Debian 12+ / Ubuntu 22.04+
sudo dnf install webkit2gtk4.1            # Fedora
sudo pacman -S webkit2gtk-4.1             # Arch
```

On Ubuntu 24.04+ the AppImage may also need FUSE 2 (`sudo apt install libfuse2t64`
or `libfuse2`). In-app automatic updates work on the AppImage edition; DEB and
RPM packages are updated by downloading the next release.

### Installation Behavior

- Store application data in the user's application data directory.
- Keep downloads in a configurable directory.
- Allow users to choose installation location where supported.
- Do not require administrator privileges for normal usage.
- Do not automatically start background services.
- Do not automatically launch at startup unless explicitly enabled.

---

## 19. MVP Scope

The first release should focus on making Wallhaven downloading genuinely convenient.

### MVP Features

1. Full-width top navigation.
2. Immersive wallpaper gallery.
3. Wallhaven API integration.
4. Wallpaper search.
5. Search filters.
6. Wallpaper preview.
7. Single download.
8. Bulk download.
9. Download manager.
10. Favorites.
11. Local download history.
12. Custom download directory.

Additional providers should be added after the first provider and download architecture are stable.

---

## 20. Future Possibilities

Potential future improvements:

- Custom provider SDK.
- Community provider extensions.
- Advanced wallpaper recommendations.
- Local wallpaper library indexing.
- Similar image search.
- Wallpaper metadata extraction.
- Automatic duplicate identification.
- Collection export/import.
- Optional synchronization.
- Optional desktop wallpaper integration.

These features should remain optional and must not turn Wallflow into a background wallpaper service.

---

## 21. Definition of Done

A release is considered functional when:

- [x] Users can search Wallhaven without opening a browser.
- [x] Users can browse wallpaper thumbnails.
- [x] Users can preview original images.
- [x] Users can download individual wallpapers.
- [x] Users can download multiple wallpapers.
- [x] Download progress is displayed correctly.
- [x] Failed downloads can be retried.
- [x] Download history persists after restarting.
- [x] Favorites persist after restarting.
- [x] Users can change the download directory.
- [x] The interface works without a permanent sidebar.
- [x] The application does not require a persistent background service.
- [x] Provider errors do not crash the application.

---

## 22. License

Choose an appropriate open-source license before public distribution.

Suggested: MIT License, subject to third-party API terms and the licenses of included assets and dependencies.

---

## Project Summary

**Wallflow** is a lightweight, modular, Wallhaven-focused wallpaper downloader built with Rust, Tauri 2, React, and TypeScript.

Its primary focus is to provide a beautiful, immersive wallpaper discovery experience while making downloading and organizing wallpapers significantly easier.

The application is not intended to replace desktop wallpaper engines. Its purpose is simple:

**Find beautiful wallpapers, preview them, and download them effortlessly — all from one desktop application.**