import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Download,
  FolderOpen,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { invoke } from "@tauri-apps/api/core";
import { cn, formatBytes, formatRelativeTime, providerMeta } from "@/lib/utils";
import { isTauriRuntime } from "@/services/api";
import { useDownloadStore } from "@/stores/use-download-store";
import { useSettingsStore } from "@/stores/use-settings-store";
import { useToastStore } from "@/stores/use-toast-store";
import { useAppStore } from "@/stores/use-app-store";
import type { DownloadStatus, DownloadTask } from "@/types";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";

const STATUS_META: Record<
  DownloadStatus,
  { label: string; className: string }
> = {
  queued: {
    label: "Queued",
    className: "border-white/10 bg-white/[0.05] text-mist-400",
  },
  downloading: {
    label: "Downloading",
    className: "border-accent/30 bg-accent/12 text-accent-strong",
  },
  paused: {
    label: "Paused",
    className: "border-sand/25 bg-sand/10 text-sand",
  },
  completed: {
    label: "Completed",
    className: "border-mint/25 bg-mint/10 text-mint",
  },
  failed: {
    label: "Failed",
    className: "border-rose/25 bg-rose/10 text-rose",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-white/10 bg-white/[0.04] text-mist-500",
  },
};

const TABS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
  { id: "failed", label: "Failed" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function TaskCard({ task }: { task: DownloadTask }) {
  const { pause, resume, cancel, retry, removeTask } = useDownloadStore();
  const openPreview = useAppStore((state) => state.openPreview);
  const push = useToastStore((state) => state.push);
  const downloadDir = useSettingsStore((state) => state.settings.downloadDir);
  const provider = providerMeta(task.wallpaper.providerId);

  const progress =
    task.totalBytes > 0 ? task.downloadedBytes / task.totalBytes : 0;
  const status = STATUS_META[task.status];
  const active = task.status === "downloading";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface-card group rounded-2xl p-3.5 transition-colors hover:border-white/[0.12]"
    >
      <div className="flex items-start gap-3.5">
        <button
          onClick={() => openPreview(task.wallpaper)}
          className="relative h-[62px] w-[62px] shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-ink-800"
        >
          <img
            src={task.wallpaper.thumbnailUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-display text-[13.5px] font-medium tracking-[-0.01em] text-mist-100">
                {task.wallpaper.title}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-mist-500">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full bg-gradient-to-br",
                    provider.accent,
                  )}
                />
                {provider.name}
                <span className="h-0.5 w-0.5 rounded-full bg-mist-600" />
                {task.wallpaper.width}×{task.wallpaper.height}
                <span className="h-0.5 w-0.5 rounded-full bg-mist-600" />
                {formatBytes(task.totalBytes)}
              </p>
            </div>

            <span
              className={cn(
                "flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.08em]",
                status.className,
              )}
            >
              {active && <Loader2 className="h-2.5 w-2.5 animate-spin" />}
              {task.status === "completed" && <Check className="h-2.5 w-2.5" />}
              {status.label}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-300",
                  task.status === "completed"
                    ? "bg-mint/80"
                    : task.status === "paused"
                      ? "bg-sand/70"
                      : task.status === "failed" || task.status === "cancelled"
                        ? "bg-rose/60"
                        : "bg-gradient-to-r from-accent/70 to-accent",
                )}
                style={{ width: `${Math.max(progress * 100, active ? 2 : 0)}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-[10px] tabular-nums text-mist-500">
              {Math.round(progress * 100)}%
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10.5px] text-mist-600">
              {task.status === "downloading"
                ? `${formatBytes(task.speed)}/s · ${formatBytes(
                    task.totalBytes - task.downloadedBytes,
                  )} remaining`
                : task.status === "completed" && task.completedAt
                  ? `Finished ${formatRelativeTime(task.completedAt)}`
                  : task.status === "failed"
                    ? task.error ?? "Connection lost"
                    : `Added ${formatRelativeTime(task.createdAt)}`}
            </p>

            <div className="flex items-center gap-0.5">
              {task.status === "downloading" && (
                <button
                  onClick={() => pause(task.id)}
                  className="grid h-7 w-7 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.07] hover:text-mist-100"
                  aria-label="Pause"
                >
                  <Pause className="h-3.5 w-3.5" />
                </button>
              )}
              {(task.status === "paused" || task.status === "queued") && (
                <button
                  onClick={() => resume(task.id)}
                  className="grid h-7 w-7 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.07] hover:text-mist-100"
                  aria-label="Resume"
                >
                  <Play className="h-3.5 w-3.5" />
                </button>
              )}
              {(task.status === "failed" || task.status === "cancelled") && (
                <button
                  onClick={() => retry(task.id)}
                  className="grid h-7 w-7 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.07] hover:text-mist-100"
                  aria-label="Retry"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              {task.status === "completed" && (
                <button
                  onClick={() => {
                    if (isTauriRuntime) {
                      void invoke("open_download_directory", {
                        path: task.savedPath
                          ? task.savedPath.replace(/[/\\][^/\\]+$/, "")
                          : downloadDir,
                      }).catch(() =>
                        push({
                          title: "Could not open folder",
                          description: downloadDir,
                          tone: "error",
                        }),
                      );
                      return;
                    }
                    push({
                      title: "Opening download folder",
                      description: downloadDir,
                    });
                  }}
                  className="grid h-7 w-7 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.07] hover:text-mist-100"
                  aria-label="Open file"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                onClick={() =>
                  task.status === "completed" || task.status === "cancelled"
                    ? removeTask(task.id)
                    : cancel(task.id)
                }
                className="grid h-7 w-7 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.07] hover:text-mist-100"
                aria-label="Remove"
              >
                {task.status === "completed" || task.status === "cancelled" ? (
                  <Trash2 className="h-3.5 w-3.5" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Downloads() {
  const [tab, setTab] = useState<TabId>("all");
  const tasks = useDownloadStore((state) => state.tasks);
  const clearCompleted = useDownloadStore((state) => state.clearCompleted);
  const downloadDir = useSettingsStore((state) => state.settings.downloadDir);
  const push = useToastStore((state) => state.push);

  const active = tasks.filter((task) =>
    ["queued", "downloading", "paused"].includes(task.status),
  );
  const completed = tasks.filter((task) => task.status === "completed");
  const failed = tasks.filter((task) =>
    ["failed", "cancelled"].includes(task.status),
  );

  const filtered = tasks.filter((task) => {
    if (tab === "active") return ["queued", "downloading", "paused"].includes(task.status);
    if (tab === "completed") return task.status === "completed";
    if (tab === "failed") return ["failed", "cancelled"].includes(task.status);
    return true;
  });

  const totalSaved = completed.reduce((sum, task) => sum + task.totalBytes, 0);

  return (
    <PageShell>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-mist-500">
            Transfer desk
          </p>
          <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.1rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Downloads
          </h1>
          <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-mist-400">
            {active.length > 0
              ? `${active.length} transfer${active.length > 1 ? "s" : ""} in flight. They keep running while you browse.`
              : "Everything you pull down lives here — queue, history and all."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              if (isTauriRuntime) {
                void invoke("open_download_directory", {
                  path: downloadDir,
                }).catch(() =>
                  push({
                    title: "Could not open folder",
                    description: downloadDir,
                    tone: "error",
                  }),
                );
                return;
              }
              push({ title: "Opening download folder", description: downloadDir });
            }}
          >
            <FolderOpen className="h-4 w-4" />
            Open folder
          </Button>
          {completed.length > 0 && (
            <Button variant="ghost" onClick={clearCompleted}>
              Clear completed
            </Button>
          )}
        </div>
      </header>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Active",
            value: String(active.length),
            hint: "in the queue",
            accent: "text-accent-strong",
          },
          {
            label: "Completed",
            value: String(completed.length),
            hint: "lifetime",
            accent: "text-mint",
          },
          {
            label: "Saved",
            value: formatBytes(totalSaved),
            hint: "on disk",
            accent: "text-mist-100",
          },
          {
            label: "Needs attention",
            value: String(failed.length),
            hint: "failed or cancelled",
            accent: failed.length > 0 ? "text-rose" : "text-mist-100",
          },
        ].map((stat) => (
          <div key={stat.label} className="surface-card rounded-2xl px-4 py-3.5">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-mist-600">
              {stat.label}
            </p>
            <p
              className={cn(
                "mt-1.5 font-display text-[22px] font-semibold tracking-[-0.03em]",
                stat.accent,
              )}
            >
              {stat.value}
            </p>
            <p className="text-[10.5px] text-mist-500">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-1 border-b border-white/[0.06] pb-3">
        {TABS.map((entry) => {
          const count =
            entry.id === "active"
              ? active.length
              : entry.id === "completed"
                ? completed.length
                : entry.id === "failed"
                  ? failed.length
                  : tasks.length;
          return (
            <button
              key={entry.id}
              onClick={() => setTab(entry.id)}
              className={cn(
                "relative flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium transition-colors",
                tab === entry.id
                  ? "bg-white/[0.07] text-white"
                  : "text-mist-500 hover:bg-white/[0.04] hover:text-mist-200",
              )}
            >
              {entry.label}
              <span className="text-[10px] text-mist-600">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-2.5">
        {filtered.length === 0 ? (
          <div className="surface-card relative flex flex-col items-center overflow-hidden rounded-3xl px-6 py-24 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(151,167,255,0.1),transparent_70%)]" />
            <div className="relative grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-mist-400">
              <Download className="h-6 w-6" />
            </div>
            <h3 className="relative mt-5 font-display text-lg font-medium">
              {tasks.length === 0 ? "Nothing downloading yet" : "Nothing in this view"}
            </h3>
            <p className="relative mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-mist-500">
              {tasks.length === 0
                ? "Find a wallpaper you like, hit download, and it will show up here."
                : "Switch tabs to see your other transfers."}
            </p>
            {tasks.length === 0 && (
              <Link to="/">
                <Button variant="primary" className="relative mt-5">
                  Browse wallpapers
                </Button>
              </Link>
            )}
          </div>
        ) : (
          filtered.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </PageShell>
  );
}
