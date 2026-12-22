# Wallflow

A fast, gallery-first desktop app for discovering, previewing, and downloading wallpapers from [Wallhaven](https://wallhaven.cc).

![Wallflow preview](assets/preview.png)

## Features

- **Immersive gallery** — masonry layout, infinite scrolling, multi-select, and bulk actions.
- **Powerful search & filters** — keywords, categories, tags, resolution, aspect ratio, sorting, and color.
- **Full-screen preview** — view original images, metadata, tags, related wallpapers, and source page.
- **Download manager** — queue, progress, pause/resume, retry, cancel, concurrency limits, and custom filename templates.
- **Favorites & collections** — organize wallpapers locally and revisit recently viewed items.
- **Download history** — keeps track of completed and failed downloads across restarts.
- **Settings** — custom download folder, themes, duplicate handling, cache controls, and optional Wallhaven API key.

## Installation

### Windows

Download the latest installer or portable build from the [Releases](https://github.com/xnors32/wallhubs/releases/latest) page:

- **MSI** or **NSIS EXE** — run the installer and follow the prompts.
- **Portable ZIP** — extract and run `Wallflow.exe`.

### Linux (x86_64)

**Universal install (any distro, no root):**

```bash
curl -fsSL https://raw.githubusercontent.com/xnors32/wallhubs/master/scripts/install-linux.sh | bash
```

Installs the latest AppImage to `~/.local/bin/wallflow.AppImage`, adds a desktop launcher and icon, and supports `--uninstall`.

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

**Runtime dependencies:**

```bash
sudo apt install libwebkit2gtk-4.1-0      # Debian 12+ / Ubuntu 22.04+
sudo dnf install webkit2gtk4.1            # Fedora
sudo pacman -S webkit2gtk-4.1             # Arch
```

On Ubuntu 24.04+, AppImage may also require FUSE 2:

```bash
sudo apt install libfuse2t64   # or libfuse2
```

## Usage

1. Open the **Discover** page to browse trending wallpapers.
2. Use **Filters** or the search bar (`Ctrl/Cmd + K` or `/`) to narrow results.
3. Click a wallpaper to preview it, favorite it, or download it.
4. Use the **Downloads** page to manage queued and completed files.
5. Open **Settings** to change the download folder, theme, cache, and other preferences.

Wallhaven's SFW feed works without an API key. To enable Sketchy/NSFW content and higher rate limits, add your Wallhaven API key in **Settings**.

## License

Wallflow is released under the [MIT License](LICENSE). Wallpapers and third-party content remain the property of their respective authors and are subject to Wallhaven's terms.
