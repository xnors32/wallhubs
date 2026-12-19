#!/usr/bin/env bash
# Install the latest Wallflow AppImage for the current user on any Linux distro.
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/xnors32/wallhubs/master/scripts/install-linux.sh | bash
#   ./scripts/install-linux.sh --uninstall
set -euo pipefail

REPO="xnors32/wallhubs"
API_URL="https://api.github.com/repos/${REPO}/releases/latest"

INSTALL_DIR="${WALLFLOW_INSTALL_DIR:-$HOME/.local/bin}"
APP_PATH="${INSTALL_DIR}/wallflow.AppImage"
ICON_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/icons/hicolor/512x512/apps"
ICON_PATH="${ICON_DIR}/wallflow.png"
DESKTOP_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
DESKTOP_PATH="${DESKTOP_DIR}/wallflow.desktop"

http_get() {
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$1"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO- "$1"
  else
    echo "Wallflow installer needs curl or wget." >&2
    exit 1
  fi
}

http_download() {
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$1" -o "$2"
  else
    wget -qO "$2" "$1"
  fi
}

uninstall() {
  rm -f "$APP_PATH" "$ICON_PATH" "$DESKTOP_PATH"
  echo "Wallflow has been removed for this user."
}

case "${1:-}" in
  --uninstall|uninstall)
    uninstall
    exit 0
    ;;
  --help|-h)
    echo "Usage: install-linux.sh [--uninstall]"
    exit 0
    ;;
esac

echo "Fetching the latest Wallflow release..."
RELEASE_JSON="$(http_get "$API_URL")"
ASSET_URL="$(
  printf '%s' "$RELEASE_JSON" \
    | grep -oE '"browser_download_url"[[:space:]]*:[[:space:]]*"[^"]+\.AppImage"' \
    | head -n 1 \
    | sed -E 's/.*"(https?:\/\/[^"]+)".*/\1/'
)"

if [ -z "$ASSET_URL" ]; then
  echo "The latest release does not contain a Linux AppImage yet." >&2
  exit 1
fi

mkdir -p "$INSTALL_DIR" "$ICON_DIR" "$DESKTOP_DIR"

echo "Downloading $(basename "$ASSET_URL")..."
TMP_FILE="$(mktemp "${APP_PATH}.XXXXXX")"
trap 'rm -f "$TMP_FILE"' EXIT
http_download "$ASSET_URL" "$TMP_FILE"
chmod +x "$TMP_FILE"
mv -f "$TMP_FILE" "$APP_PATH"
trap - EXIT

# The AppImage carries the app icon internally, but desktop launchers look for
# an icon theme file. Best-effort download; install still succeeds without it.
if http_download "https://raw.githubusercontent.com/${REPO}/master/app-icon.png" "$ICON_PATH" 2>/dev/null; then
  :
else
  rm -f "$ICON_PATH"
fi

cat > "$DESKTOP_PATH" <<EOF
[Desktop Entry]
Type=Application
Name=Wallflow
Comment=Wallhaven wallpaper discovery and downloader
Exec="$APP_PATH"
Icon=wallflow
Terminal=false
Categories=Graphics;Photography;
StartupWMClass=Wallflow
EOF

command -v update-desktop-database >/dev/null 2>&1 \
  && update-desktop-database "$DESKTOP_DIR" >/dev/null 2>&1 || true
command -v gtk-update-icon-cache >/dev/null 2>&1 \
  && gtk-update-icon-cache -q "${XDG_DATA_HOME:-$HOME/.local/share}/icons/hicolor" >/dev/null 2>&1 || true

echo "Wallflow installed at $APP_PATH"
echo "Launch it from your application menu (Wallflow) or run: $APP_PATH"
case ":$PATH:" in
  *":$INSTALL_DIR:"*) ;;
  *)
    echo "Note: add $INSTALL_DIR to your PATH to run 'wallflow.AppImage' from a terminal."
    ;;
esac

if [ -z "${APPIMAGE:-}" ] && {
  ! command -v ldconfig >/dev/null 2>&1 \
    || ! ldconfig -p 2>/dev/null | grep -q 'libwebkit2gtk-4.1.so.0'
}; then
  echo
  echo "Wallflow needs WebKitGTK 4.1 at runtime. Install it with your package manager:"
  echo "  Debian/Ubuntu: sudo apt install libwebkit2gtk-4.1-0"
  echo "  Fedora:        sudo dnf install webkit2gtk4.1"
  echo "  Arch:          sudo pacman -S webkit2gtk-4.1"
fi
