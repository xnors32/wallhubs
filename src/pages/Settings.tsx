import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { getVersion } from "@tauri-apps/api/app";
import {
  ArrowUpRight,
  Check,
  Database,
  Download,
  HardDrive,
  Info,
  KeyRound,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { MOCK_WALLPAPERS, PROVIDERS } from "@/lib/mock-data";
import { cn, filenameFor, formatBytes } from "@/lib/utils";
import type { Purity } from "@/types";
import { useSettingsStore } from "@/stores/use-settings-store";
import { useLibraryStore } from "@/stores/use-library-store";
import { useDownloadStore } from "@/stores/use-download-store";
import { useToastStore } from "@/stores/use-toast-store";
import { isTauriRuntime } from "@/services/api";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Palette;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-card overflow-hidden rounded-3xl">
      <div className="flex items-start gap-3 border-b border-white/[0.055] px-5 py-4 sm:px-6">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-mist-300">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <div>
          <h2 className="font-display text-[14px] font-semibold tracking-[-0.01em] text-mist-100">
            {title}
          </h2>
          <p className="mt-0.5 text-[11.5px] text-mist-500">{description}</p>
        </div>
      </div>
      <div className="divide-y divide-white/[0.045]">{children}</div>
    </section>
  );
}

function Row({
  title,
  description,
  children,
  stacked = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  stacked?: boolean;
}) {
  return (
    <div
      className={cn(
        "gap-4 px-5 py-4 sm:px-6",
        stacked
          ? "flex flex-col"
          : "flex flex-wrap items-center justify-between",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-medium text-mist-200">{title}</p>
        {description && (
          <p className="mt-0.5 max-w-lg text-[11px] leading-relaxed text-mist-500">
            {description}
          </p>
        )}
      </div>
      <div className={cn(stacked ? "w-full" : "shrink-0")}>{children}</div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-10 rounded-full border transition-colors duration-300",
        checked
          ? "border-accent/40 bg-accent/80"
          : "border-white/10 bg-white/[0.08]",
      )}
    >
      <span
        className={cn(
          "absolute left-0 top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.4)] transition-transform duration-300",
          checked ? "translate-x-[19px]" : "translate-x-[3px]",
        )}
      />
    </button>
  );
}

const inputClass =
  "h-9 w-full rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 text-[12.5px] text-mist-100 placeholder:text-mist-600 transition-colors focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/15";

const PURITY_OPTIONS: Array<{
  id: Purity;
  label: string;
  dotClass: string;
}> = [
  { id: "sfw", label: "SFW", dotClass: "bg-mint" },
  { id: "sketchy", label: "Sketchy", dotClass: "bg-amber-400" },
  { id: "nsfw", label: "NSFW · 18+", dotClass: "bg-red-400" },
];

export function Settings() {
  const settings = useSettingsStore((state) => state.settings);
  const updateSettings = useSettingsStore((state) => state.updateSettings);
  const resetSettings = useSettingsStore((state) => state.resetSettings);
  const push = useToastStore((state) => state.push);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLibrary, setConfirmLibrary] = useState(false);

  type UpdateState =
    | { status: "idle" }
    | { status: "checking" }
    | { status: "up-to-date"; version: string }
    | { status: "available"; version: string; notes?: string }
    | { status: "downloading"; version: string; progress: number }
    | { status: "error"; message: string };

  const [updateState, setUpdateState] = useState<UpdateState>({ status: "idle" });
  const pendingUpdate = useRef<Update | null>(null);

  const togglePurity = (purity: Purity) => {
    const current = settings.purity;
    if (current.includes(purity)) {
      // Keep at least one classification enabled.
      if (current.length > 1) {
        updateSettings({ purity: current.filter((entry) => entry !== purity) });
      }
      return;
    }
    if (purity !== "sfw" && !settings.wallhavenApiKey.trim()) {
      push({
        title: "API key required",
        description: "Add a Wallhaven API key to enable Sketchy or NSFW results.",
        tone: "error",
      });
      return;
    }
    updateSettings({ purity: [...current, purity] });
  };

  const checkUpdate = async () => {
    if (!isTauriRuntime) {
      push({
        title: "Update hanya di aplikasi desktop",
        description: "Buka Wallflow versi terpasang untuk memakai pembaruan otomatis.",
      });
      return;
    }

    const supported = await invoke<boolean>("supports_self_update").catch(
      () => true,
    );
    if (!supported) {
      setUpdateState({ status: "idle" });
      push({
        title: "Update otomatis hanya untuk AppImage",
        description:
          "Paket .deb/.rpm diperbarui lewat halaman rilis GitHub. Gunakan AppImage untuk update di dalam aplikasi.",
      });
      return;
    }

    setUpdateState({ status: "checking" });
    try {
      const update = await check();
      if (update) {
        pendingUpdate.current = update;
        setUpdateState({
          status: "available",
          version: update.version,
          notes: update.body ?? undefined,
        });
        push({
          title: `Update tersedia: v${update.version}`,
          description: "Klik Update sekarang untuk memasang tanpa install ulang.",
          tone: "success",
        });
      } else {
        pendingUpdate.current = null;
        const version = await getVersion();
        setUpdateState({ status: "up-to-date", version });
        push({ title: "Sudah versi terbaru", description: `v${version}` });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setUpdateState({ status: "error", message });
      push({ title: "Gagal cek update", description: message, tone: "error" });
    }
  };

  const installUpdate = async () => {
    const update = pendingUpdate.current;
    if (!update) {
      return;
    }

    let total = 0;
    let downloaded = 0;
    setUpdateState({ status: "downloading", version: update.version, progress: 0 });

    try {
      await update.downloadAndInstall((event) => {
        if (event.event === "Started") {
          total = event.data.contentLength ?? 0;
        } else if (event.event === "Progress") {
          downloaded += event.data.chunkLength;
          const progress = total > 0 ? Math.min(100, Math.round((downloaded / total) * 100)) : 0;
          setUpdateState({ status: "downloading", version: update.version, progress });
        } else if (event.event === "Finished") {
          setUpdateState({ status: "downloading", version: update.version, progress: 100 });
        }
      });

      push({ title: "Update terpasang", description: "Wallflow akan restart sebentar." });
      await relaunch();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setUpdateState({ status: "error", message });
      push({ title: "Gagal memasang update", description: message, tone: "error" });
    }
  };

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const chooseFolder = async () => {
    if (!isTauriRuntime) {
      push({
        title: "Folder picker",
        description: "Open the native build to choose a folder. You can also edit the path directly.",
      });
      return;
    }

    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: "Choose download folder",
        defaultPath: settings.downloadDir,
      });
      if (typeof selected === "string" && selected.length > 0) {
        updateSettings({ downloadDir: selected });
        push({ title: "Download folder updated", description: selected });
      }
    } catch (error) {
      push({
        title: "Could not open folder picker",
        description: String(error),
        tone: "error",
      });
    }
  };

  const exportConfig = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "wallflow-config.json";
    anchor.click();
    URL.revokeObjectURL(url);
    push({ title: "Configuration exported", description: "wallflow-config.json" });
  };

  return (
    <PageShell className="max-w-[980px]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-mist-500">
            Control room
          </p>
          <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.1rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Settings
          </h1>
          <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-mist-400">
            Tune the gallery, downloads and cache. Everything here is stored
            locally and applied immediately.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
          </span>
          <span className="text-[10.5px] text-mist-400">
            {isTauriRuntime ? "Native runtime" : "Browser preview"}
          </span>
        </div>
      </header>

      <div className="mt-9 space-y-5">
        <Section
          icon={Palette}
          title="General"
          description="How Wallflow looks and behaves on launch."
        >
          <Row title="Theme" description="Dark by default. OLED goes fully black." stacked>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "midnight", label: "Midnight" },
                  { id: "oled", label: "OLED black" },
                  { id: "graphite", label: "Graphite" },
                ] as const
              ).map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => updateSettings({ theme: theme.id })}
                  className={cn(
                    "h-8 rounded-lg border px-3 text-[12px] font-medium transition-all",
                    settings.theme === theme.id
                      ? "border-white/20 bg-white/[0.1] text-white"
                      : "border-white/[0.07] bg-white/[0.02] text-mist-400 hover:border-white/15 hover:text-mist-200",
                  )}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </Row>
          <Row
            title="Reduce motion"
            description="Minimize transitions and gallery reveals."
          >
            <Toggle
              checked={settings.reduceMotion}
              onChange={(reduceMotion) => updateSettings({ reduceMotion })}
            />
          </Row>
          <Row
            title="Confirm before download"
            description="Ask before starting a single download."
          >
            <Toggle
              checked={settings.confirmBeforeDownload}
              onChange={(confirmBeforeDownload) =>
                updateSettings({ confirmBeforeDownload })
              }
            />
          </Row>
        </Section>

        <Section
          icon={Download}
          title="Downloads"
          description="Where files land and how they are named."
        >
          <Row
            title="Download directory"
            description="Every saved wallpaper goes here. Created automatically."
            stacked
          >
            <div className="flex gap-2">
              <input
                value={settings.downloadDir}
                onChange={(event) =>
                  updateSettings({ downloadDir: event.target.value })
                }
                className={cn(inputClass, "flex-1 font-mono text-[11.5px]")}
              />
              <Button
                variant="secondary"
                size="md"
                onClick={chooseFolder}
              >
                Browse
              </Button>
            </div>
          </Row>

          <Row
            title="Filename template"
            description="Tokens: {provider} {wallpaper_id} {title} {width} {height} {ext}"
            stacked
          >
            <input
              value={settings.filenameTemplate}
              onChange={(event) =>
                updateSettings({ filenameTemplate: event.target.value })
              }
              className={cn(inputClass, "font-mono text-[11.5px]")}
            />
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2">
              <span className="text-[9.5px] uppercase tracking-[0.14em] text-mist-600">
                Preview
              </span>
              <code className="truncate text-[11px] text-mint/80">
                {filenameFor(MOCK_WALLPAPERS[0], settings.filenameTemplate)}
              </code>
            </div>
          </Row>

          <Row
            title="Maximum concurrent downloads"
            description="Too many at once can throttle a provider."
            stacked
          >
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={1}
                max={6}
                value={settings.maxConcurrent}
                onChange={(event) =>
                  updateSettings({ maxConcurrent: Number(event.target.value) })
                }
                className="h-1 flex-1 appearance-none rounded-full bg-white/10 accent-[#97a7ff]"
              />
              <span className="grid h-8 w-9 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[12px] font-medium text-mist-200">
                {settings.maxConcurrent}
              </span>
            </div>
          </Row>

          <Row
            title="Duplicate handling"
            description="What to do when the target filename already exists."
          >
            <select
              value={settings.duplicateHandling}
              onChange={(event) =>
                updateSettings({
                  duplicateHandling: event.target
                    .value as typeof settings.duplicateHandling,
                })
              }
              className={cn(inputClass, "w-40 cursor-pointer")}
            >
              <option value="rename">Rename copy</option>
              <option value="skip">Skip file</option>
              <option value="overwrite">Overwrite</option>
            </select>
          </Row>

          <Row
            title="Verify checksums"
            description="Compare SHA-256 after transfer when the source provides one."
          >
            <Toggle
              checked={settings.verifyChecksums}
              onChange={(verifyChecksums) => updateSettings({ verifyChecksums })}
            />
          </Row>
        </Section>

        <Section
          icon={Sparkles}
          title="Provider"
          description="Wallhaven is the single source behind every result."
        >
          <div className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
            <span className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-[#8b9cff] via-[#a78bfa] to-[#5eead4] ring-1 ring-inset ring-white/20" />
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-medium text-mist-200">
                {PROVIDERS[0].name}
              </p>
              <p className="truncate text-[10.5px] text-mist-600">
                {PROVIDERS[0].tagline} · {PROVIDERS[0].count} pieces · native API
              </p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full border border-mint/20 bg-mint/[0.07] px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.08em] text-mint">
              <Check className="h-3 w-3" />
              Connected
            </span>
          </div>
        </Section>

        <Section
          icon={KeyRound}
          title="Wallhaven"
          description="Wallhaven API access, including adult content."
        >
          <Row
            title="API Key"
            description="Required for Sketchy and NSFW results. Get one at wallhaven.cc/settings/account."
            stacked
          >
            <input
              type="password"
              value={settings.wallhavenApiKey}
              onChange={(event) =>
                updateSettings({ wallhavenApiKey: event.target.value })
              }
              placeholder="Paste your Wallhaven API key..."
              className={cn(inputClass, "font-mono text-[11.5px]")}
            />
            {settings.wallhavenApiKey.length > 0 && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-mint/80">
                <Check className="h-3 w-3" />
                API key stored locally
              </p>
            )}
          </Row>
          <Row
            title="Content purity"
            description="Applied automatically to every browse session. Sketchy and NSFW need a valid API key."
            stacked
          >
            <div className="flex flex-wrap gap-1.5">
              {PURITY_OPTIONS.map((option) => {
                const active = settings.purity.includes(option.id);
                return (
                  <button
                    key={option.id}
                    onClick={() => togglePurity(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "flex h-9 items-center gap-2 rounded-lg border px-3 text-[12px] font-medium transition-all duration-200",
                      active
                        ? "border-white/20 bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                        : "border-white/[0.07] bg-white/[0.02] text-mist-400 hover:border-white/15 hover:text-mist-200",
                    )}
                  >
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        option.dotClass,
                        !active && "opacity-30",
                      )}
                    />
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-mist-600">
              {settings.purity.includes("nsfw")
                ? "18+ content is enabled for this profile. You can turn it off here at any time."
                : "SFW is safe for work. Sketchy and NSFW pull from Wallhaven and require an API key."}
            </p>
            {!settings.wallhavenApiKey.trim() &&
              settings.purity.some((entry) => entry !== "sfw") && (
                <p className="mt-1.5 text-[10.5px] text-amber-400/90">
                  Add an API key above, otherwise Sketchy and NSFW results will be
                  rejected by Wallhaven.
                </p>
              )}
          </Row>
        </Section>

        <Section
          icon={HardDrive}
          title="Performance"
          description="Image cache and thumbnail strategy."
        >
          <Row
            title="Image cache limit"
            description={`Currently reserving ${settings.cacheSizeMb} MB for thumbnails and previews.`}
            stacked
          >
            <input
              type="range"
              min={128}
              max={2048}
              step={128}
              value={settings.cacheSizeMb}
              onChange={(event) =>
                updateSettings({ cacheSizeMb: Number(event.target.value) })
              }
              className="h-1 w-full appearance-none rounded-full bg-white/10 accent-[#97a7ff]"
            />
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent/60 to-accent"
                style={{
                  width: `${Math.min((186 / settings.cacheSizeMb) * 100, 100)}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[10.5px] text-mist-600">
              {formatBytes(186 * 1024 * 1024)} used of{" "}
              {formatBytes(settings.cacheSizeMb * 1024 * 1024)}
            </p>
          </Row>

          <Row
            title="Maximum thumbnail width"
            description="Larger thumbnails look sharper but cost more memory."
            stacked
          >
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={400}
                max={1200}
                step={100}
                value={settings.thumbnailMax}
                onChange={(event) =>
                  updateSettings({ thumbnailMax: Number(event.target.value) })
                }
                className="h-1 flex-1 appearance-none rounded-full bg-white/10 accent-[#97a7ff]"
              />
              <span className="grid h-8 w-16 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[11.5px] font-medium text-mist-200">
                {settings.thumbnailMax}px
              </span>
            </div>
          </Row>

          <Row
            title="Clear image cache"
            description="Frees disk space. Thumbnails will be re-fetched."
          >
            <Button
              variant="secondary"
              size="sm"
              onClick={() => push({ title: "Cache cleared", description: "0 B freed" })}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Clear cache
            </Button>
          </Row>
        </Section>

        <Section
          icon={Database}
          title="Advanced"
          description="Storage, export and irreversible actions."
        >
          <Row
            title="Local database"
            description={isTauriRuntime ? "SQLite · app data directory" : "Demo data stored in the browser preview."}
          >
            <code className="rounded-lg border border-white/[0.07] bg-black/20 px-2.5 py-1.5 font-mono text-[10.5px] text-mist-400">
              wallflow.db
            </code>
          </Row>

          <Row
            title="Export configuration"
            description="Download a JSON snapshot of your settings."
          >
            <Button variant="secondary" size="sm" onClick={exportConfig}>
              Export JSON
            </Button>
          </Row>

          <Row
            title="Reset library"
            description="Remove favorites and collections from this device."
          >
            {confirmLibrary ? (
              <div className="flex gap-1.5">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    useLibraryStore.setState({
                      favorites: [],
                      collections: [],
                      history: [],
                      recentlyViewed: [],
                    });
                    setConfirmLibrary(false);
                    push({ title: "Library cleared" });
                  }}
                >
                  Confirm
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmLibrary(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmLibrary(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Reset library
              </Button>
            )}
          </Row>

          <Row
            title="Cek pembaruan"
            description="Periksa dan pasang versi terbaru tanpa install ulang."
          >
            <div className="flex flex-wrap items-center justify-end gap-2">
              {updateState.status === "available" && (
                <a
                  href={`https://github.com/xnors32/wallhubs/releases/tag/v${updateState.version}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[11px] text-accent hover:underline"
                >
                  v{updateState.version} tersedia
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
              {updateState.status === "up-to-date" && (
                <span className="flex items-center gap-1.5 text-[11px] text-mint/80">
                  <Check className="h-3 w-3" />
                  Sudah terbaru
                </span>
              )}
              {updateState.status === "downloading" && (
                <span className="text-[11px] text-mist-400">
                  Mengunduh… {updateState.progress}%
                </span>
              )}
              {updateState.status === "error" && (
                <span
                  className="max-w-[220px] truncate text-[11px] text-rose/80"
                  title={updateState.message}
                >
                  {updateState.message}
                </span>
              )}
              {updateState.status === "available" ? (
                <Button variant="primary" size="sm" onClick={installUpdate}>
                  <Download className="h-3.5 w-3.5" />
                  Update sekarang
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={checkUpdate}
                  disabled={
                    updateState.status === "checking" || updateState.status === "downloading"
                  }
                >
                  <RefreshCw
                    className={cn(
                      "h-3.5 w-3.5",
                      updateState.status === "checking" && "animate-spin",
                    )}
                  />
                  {updateState.status === "checking" ? "Memeriksa…" : "Cek update"}
                </Button>
              )}
            </div>
          </Row>

          <Row
            title="Reset settings"
            description="Restore every option on this page to its default."
          >
            {confirmReset ? (
              <div className="flex gap-1.5">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    resetSettings();
                    setConfirmReset(false);
                    push({ title: "Settings restored" });
                  }}
                >
                  Confirm
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => setConfirmReset(true)}>
                Reset settings
              </Button>
            )}
          </Row>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/[0.06] bg-white/[0.015] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-mist-400">
              <Info className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[12px] font-medium text-mist-200">
                Wallflow 0.1.0
              </p>
              <p className="text-[10.5px] text-mist-600">
                Tauri 2 · Rust · React · SQLite
              </p>
            </div>
          </div>
          <p className="flex items-center gap-1.5 text-[10.5px] text-mist-600">
            <ShieldCheck className="h-3.5 w-3.5 text-mint/70" />
            Local-first. No account, no telemetry.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
