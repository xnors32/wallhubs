# Developing Wallflow

A working implementation of the specification in `README.md`: Tauri 2 + Rust core,
React 19 + TypeScript + Vite 6 + Tailwind CSS v4.

## Requirements

- Node.js 20+ and pnpm 10+
- Rust 1.77+ with the MSVC toolchain on Windows
- WebView2 runtime (preinstalled on Windows 10/11)

## Commands

```bash
pnpm install            # install frontend dependencies
pnpm dev                # browser preview at http://localhost:1420
pnpm tauri dev          # native desktop window (live Wallhaven data)
pnpm build              # typecheck + production web build
pnpm tauri build        # packaged desktop installer
```

The browser preview uses the bundled demo catalogue and simulated transfers so
every screen stays explorable without network access to provider APIs. The
native build talks to Wallhaven directly and writes real files to disk.

## Providers

| Provider | Native integration |
|---|---|
| Wallhaven | Search, details, featured, downloads (no API key required for SFW) |
| Unsplash / Pexels / Pixabay / DeviantArt | UI ready, requests currently fall back to the demo catalogue |

Set `WALLHAVEN_API_KEY` in the environment before `pnpm tauri dev` to unlock
NSFW-inclusive queries and higher rate limits. The Wallhaven key is optional for
the default SFW feed.

To add a provider, implement the same command surface in
`src-tauri/src/lib.rs` and return the shared `Wallpaper` shape. The frontend
already normalizes all providers into one gallery.

## What is wired

- Infinite masonry gallery, filters, sorting and provider/category chips.
- Immersive preview with metadata, tags, related wallpapers and collection menu.
- Multi-select and bulk queueing from the gallery.
- Download queue with concurrency limits, progress, retry, cancel and history.
  Native builds stream through Rust; browser preview simulates progress.
- Favorites, collections, recently viewed and search history persisted locally.
- Settings for theme (midnight / OLED / graphite), filename templates, download
  folder, concurrency, duplicate handling, cache and reduced motion.
- Keyboard shortcuts: `Ctrl/Cmd + K` or `/` focuses search, `Esc` closes overlays.

## Layout

```
src-tauri/              Rust core, providers, download streaming, Tauri config
src/app/                App shell, router, providers
src/components/         navigation, search, gallery, preview, downloads, feedback
src/pages/              Discover, Explore, Collections, Downloads, Settings
src/stores/             Zustand stores (app, library, downloads, settings, toasts)
src/services/api.ts     Tauri invoke boundary + browser fallback catalogue
src/lib/mock-data.ts    Deterministic demo catalogue used by the browser preview
src/styles/globals.css  Design tokens, glass, grain, ambient and theme utilities
```

## Design notes

The interface is gallery-first with a floating glass navigation bar and a mobile
dock — no permanent sidebar. The visual language is midnight ink, aurora light,
film grain, inner-highlight glass surfaces, editorial display type (Sora) and a
restrained periwinkle/mint accent. Theme variants are applied through
`html[data-theme]`.
