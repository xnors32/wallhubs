# Developing Wallflow

A working implementation of the specification in `README.md`: Tauri 2 + Rust core,
React 19 + TypeScript + Vite 6 + Tailwind CSS v4.

## Requirements

- Node.js 20+ and pnpm 12+ (dependency build approvals live in `pnpm-workspace.yaml`)
- Rust 1.77+ with the MSVC toolchain on Windows
- WebView2 runtime (preinstalled on Windows 10/11)
- On Linux: WebKitGTK 4.1 and Tauri system dependencies (Ubuntu/Debian example):

```bash
sudo apt update
sudo apt install -y libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf
```

  Fedora: `sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file libappindicator-gtk3-devel librsvg2-devel patchelf`
  Arch: `sudo pacman -S webkit2gtk-4.1 base-devel curl wget file openssl libappindicator-gtk3 librsvg patchelf`

## Commands

```bash
pnpm install            # install frontend dependencies
pnpm dev                # browser preview at http://localhost:1420
pnpm tauri dev          # native desktop window (live Wallhaven data)
pnpm build              # typecheck + production web build
pnpm tauri build        # packaged desktop installer (Windows: MSI + NSIS)
pnpm tauri build --bundles deb,rpm,appimage   # Linux packages
```

The browser preview uses the bundled demo catalogue and simulated transfers so
every screen stays explorable without network access to provider APIs. The
native build talks to Wallhaven directly and writes real files to disk.

## Provider

Wallhaven is the only source in the shipping app.

| Provider | Native integration |
|---|---|
| Wallhaven | Search, details, featured, downloads (no API key required for SFW) |

Set `WALLHAVEN_API_KEY` in the environment before `pnpm tauri dev`, or paste a
key in Settings, to unlock Sketchy/NSFW queries and higher rate limits. The key
is optional for the default SFW feed. The provider layer stays modular so more
sources can be added later without changing the UI contract.

## What is wired

- Infinite masonry gallery with balanced columns, filters and smooth live sorting.
  The default Discover feed is a seeded random shuffle that keeps loading as you
  scroll, and filter choices (mood, sort, aspect, resolution) persist across
  restarts. Content purity (SFW/Sketchy/NSFW) is configured once in Settings and
  applied to every query, so browsing never needs it re-enabled.
- Immersive preview with metadata, tags, related wallpapers and collection menu.
- Multi-select and bulk queueing from the gallery, driven from the navbar.
- Download queue with concurrency limits, progress, retry, cancel, pause/resume
  and history. Native builds stream into a `.part` file through Rust, so paused,
  cancelled and retried transfers are controlled for real; the browser preview
  simulates progress.
- Favorites, collections, recently viewed and search history persisted locally.
- Settings for theme (midnight / OLED / graphite), filename templates, download
  folder, concurrency, duplicate handling, cache and reduced motion.
- Global search palette from any screen; `Ctrl/Cmd + K` or `/` opens it, `Esc` closes overlays.
- In-app updates through `tauri-plugin-updater`: Settings → **Cek update** verifies
  and installs a signed release, then restarts. See [RELEASING.md](RELEASING.md).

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

The interface is gallery-first with a full-width opaque top bar and a mobile
dock — no permanent sidebar. The bar stays pinned while scrolling and carries
Discover's Filters and Select controls. The visual language is midnight ink,
aurora light, film grain, inner-highlight glass surfaces, editorial display type
(Sora) and a restrained periwinkle/mint accent. Theme variants are applied
through `html[data-theme]`.
