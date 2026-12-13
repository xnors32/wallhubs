import { create } from "zustand";
import { persist } from "zustand/middleware";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { filenameFor, wallpaperFileId } from "@/lib/utils";
import { isTauriRuntime } from "@/services/api";
import { useSettingsStore } from "@/stores/use-settings-store";
import { useToastStore } from "@/stores/use-toast-store";
import type { DownloadTask, Wallpaper } from "@/types";

interface DownloadState {
  tasks: DownloadTask[];
  startDownload: (wallpaper: Wallpaper) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
  cancel: (id: string) => void;
  retry: (id: string) => void;
  removeTask: (id: string) => void;
  clearCompleted: () => void;
}

let ticker: number | null = null;

// Wallpaper ids currently being checked against the download folder. Guards
// against a double click enqueueing two copies while the scan is in flight.
const pendingChecks = new Set<string>();

function ensureTicker() {
  if (ticker !== null) return;
  ticker = window.setInterval(() => {
    const { tasks } = useDownloadStore.getState();
    const maxConcurrent = useSettingsStore.getState().settings.maxConcurrent;
    // Native and simulated transfers share the same concurrency budget.
    const activeCount = tasks.filter(
      (task) => task.status === "downloading",
    ).length;
    let slots = Math.max(0, maxConcurrent - activeCount);
    const finished: DownloadTask[] = [];

    const next = tasks.map((task) => {
      if (task.source === "native") return task;

      if (task.status === "queued" && slots > 0) {
        slots -= 1;
        return {
          ...task,
          status: "downloading" as const,
          speed: 1_400_000 + Math.random() * 2_400_000,
        };
      }

      if (task.status !== "downloading") return task;

      const downloadedBytes = Math.min(
        task.totalBytes,
        task.downloadedBytes + task.speed * 0.4,
      );

      if (downloadedBytes >= task.totalBytes) {
        const completed: DownloadTask = {
          ...task,
          downloadedBytes: task.totalBytes,
          status: "completed",
          speed: 0,
          completedAt: Date.now(),
        };
        finished.push(completed);
        return completed;
      }

      return { ...task, downloadedBytes };
    });

    useDownloadStore.setState({ tasks: next });

    finished.forEach((completed) => {
      useToastStore.getState().push({
        title: "Download complete",
        description: completed.wallpaper.title,
        tone: "success",
        image: completed.wallpaper.thumbnailUrl,
      });
    });

    pumpNative();
  }, 400);
}

function beginNativeTransfer(task: DownloadTask) {
  const settings = useSettingsStore.getState().settings;
  const fileName = filenameFor(task.wallpaper, settings.filenameTemplate);

  void invoke<string>("download_wallpaper", {
    id: task.id,
    url: task.wallpaper.originalUrl,
    fileName,
    downloadDir: settings.downloadDir,
    duplicateHandling: settings.duplicateHandling,
  })
    .then((path) => finishTask(task.id, path, task.wallpaper.fileSize))
    .catch((error: unknown) => {
      // Cancel is an expected exit; the cancel action already set the state.
      const current = useDownloadStore
        .getState()
        .tasks.find((entry) => entry.id === task.id);
      if (current?.status === "cancelled") return;

      useDownloadStore.setState((state) => ({
        tasks: state.tasks.map((entry) =>
          entry.id === task.id
            ? { ...entry, status: "failed", speed: 0, error: String(error) }
            : entry,
        ),
      }));
      useToastStore.getState().push({
        title: "Download failed",
        description: task.wallpaper.title,
        tone: "error",
      });
      pumpNative();
    });
}

/**
 * Starts queued native transfers while respecting the concurrency limit.
 * Called by the ticker and right after queue-changing actions.
 */
function pumpNative() {
  const tasks = useDownloadStore.getState().tasks;
  const maxConcurrent = useSettingsStore.getState().settings.maxConcurrent;
  const active = tasks.filter((task) => task.status === "downloading").length;
  const slots = Math.max(0, maxConcurrent - active);
  if (slots === 0) return;

  tasks
    .filter((task) => task.source === "native" && task.status === "queued")
    .slice(0, slots)
    .forEach((task) => {
      useDownloadStore.setState((state) => ({
        tasks: state.tasks.map((entry) =>
          entry.id === task.id ? { ...entry, status: "downloading" } : entry,
        ),
      }));
      beginNativeTransfer(task);
    });
}

/** Sends a control signal to the Rust transfer with this id. */
async function nativeControl(
  command: "pause_download" | "resume_download" | "cancel_download",
  id: string,
): Promise<boolean> {
  try {
    return await invoke<boolean>(command, { id });
  } catch (error) {
    console.warn(`[wallflow] ${command} failed`, error);
    return false;
  }
}

function finishTask(id: string, path: string, bytes: number) {
  let finished: DownloadTask | undefined;

  useDownloadStore.setState((state) => ({
    tasks: state.tasks.map((task) => {
      if (
        task.id !== id ||
        task.status === "completed" ||
        task.status === "cancelled"
      ) {
        return task;
      }

      finished = {
        ...task,
        status: "completed",
        downloadedBytes: bytes || task.totalBytes,
        totalBytes: task.totalBytes || bytes,
        speed: 0,
        completedAt: Date.now(),
        savedPath: path,
      };
      return finished;
    }),
  }));

  if (finished) {
    useToastStore.getState().push({
      title: "Download complete",
      description: finished.wallpaper.title,
      tone: "success",
      image: finished.wallpaper.thumbnailUrl,
    });
  }
  pumpNative();
}

export const useDownloadStore = create<DownloadState>()(
  persist(
    (set, get) => ({
      tasks: [],

      startDownload: (wallpaper) => {
        const settings = useSettingsStore.getState().settings;

        const completed = get().tasks.find(
          (task) =>
            task.wallpaper.id === wallpaper.id && task.status === "completed",
        );
        if (completed) {
          useToastStore.getState().push({
            title: "Already downloaded",
            description: completed.savedPath ?? wallpaper.title,
            image: wallpaper.thumbnailUrl,
          });
          return;
        }

        const active = get().tasks.find(
          (task) =>
            task.wallpaper.id === wallpaper.id &&
            ["queued", "downloading", "paused"].includes(task.status),
        );
        if (active) {
          useToastStore.getState().push({
            title: "Already in the queue",
            description: wallpaper.title,
          });
          ensureTicker();
          return;
        }

        const enqueue = () => {
          // The folder scan is async, so re-check in case another click or
          // another tab queued the same wallpaper in the meantime.
          const duplicate = get().tasks.find(
            (task) =>
              task.wallpaper.id === wallpaper.id &&
              ["queued", "downloading", "paused", "completed"].includes(
                task.status,
              ),
          );
          if (duplicate) return;

          const task: DownloadTask = {
            id: crypto.randomUUID(),
            wallpaper,
            status: "queued",
            downloadedBytes: 0,
            totalBytes: wallpaper.fileSize,
            speed: 0,
            createdAt: Date.now(),
            source: isTauriRuntime ? "native" : "simulated",
          };

          set({ tasks: [task, ...get().tasks] });
          useToastStore.getState().push({
            title: "Download queued",
            description: wallpaper.title,
            image: wallpaper.thumbnailUrl,
          });

          if (isTauriRuntime) {
            pumpNative();
            return;
          }

          ensureTicker();
        };

        // The browser preview has no filesystem; rely on task history there.
        if (!isTauriRuntime) {
          enqueue();
          return;
        }

        if (pendingChecks.has(wallpaper.id)) return;
        pendingChecks.add(wallpaper.id);

        void invoke<string | null>("find_downloaded_wallpaper", {
          downloadDir: settings.downloadDir,
          fileName: filenameFor(wallpaper, settings.filenameTemplate),
          wallpaperId: wallpaperFileId(wallpaper),
        })
          .then((existing) => {
            if (!existing) {
              enqueue();
              return;
            }

            const now = Date.now();
            const found: DownloadTask = {
              id: crypto.randomUUID(),
              wallpaper,
              status: "completed",
              downloadedBytes: wallpaper.fileSize,
              totalBytes: wallpaper.fileSize,
              speed: 0,
              createdAt: now,
              completedAt: now,
              savedPath: existing,
              source: "native",
            };

            set({ tasks: [found, ...get().tasks] });
            useToastStore.getState().push({
              title: "Already downloaded",
              description: "Found the existing file in your download folder.",
              image: wallpaper.thumbnailUrl,
            });
          })
          .catch(() => enqueue())
          .finally(() => pendingChecks.delete(wallpaper.id));
      },

      pause: (id) => {
        const task = get().tasks.find((entry) => entry.id === id);
        if (!task || task.status !== "downloading") return;

        set({
          tasks: get().tasks.map((entry) =>
            entry.id === id ? { ...entry, status: "paused", speed: 0 } : entry,
          ),
        });

        if (task.source === "native") void nativeControl("pause_download", id);
        pumpNative();
      },

      resume: (id) => {
        const task = get().tasks.find((entry) => entry.id === id);
        if (!task) return;
        if (task.status !== "paused" && task.status !== "queued") return;

        if (task.source !== "native") {
          set({
            tasks: get().tasks.map((entry) =>
              entry.id === id ? { ...entry, status: "queued" } : entry,
            ),
          });
          ensureTicker();
          return;
        }

        if (task.status === "queued") {
          pumpNative();
          return;
        }

        set({
          tasks: get().tasks.map((entry) =>
            entry.id === id ? { ...entry, status: "downloading" } : entry,
          ),
        });

        // A paused transfer keeps running in Rust, but that state does not
        // survive an app restart. Queue a fresh transfer when the original is
        // gone.
        void nativeControl("resume_download", id).then((alive) => {
          if (alive) return;
          set({
            tasks: get().tasks.map((entry) =>
              entry.id === id ? { ...entry, status: "queued" } : entry,
            ),
          });
          pumpNative();
        });
      },

      cancel: (id) => {
        const task = get().tasks.find((entry) => entry.id === id);
        if (!task) return;
        if (task.status === "completed" || task.status === "cancelled") return;

        set({
          tasks: get().tasks.map((entry) =>
            entry.id === id
              ? { ...entry, status: "cancelled", speed: 0 }
              : entry,
          ),
        });

        if (task.source === "native") void nativeControl("cancel_download", id);
        pumpNative();
      },

      retry: (id) => {
        const task = get().tasks.find((entry) => entry.id === id);
        if (!task) return;
        if (task.status !== "failed" && task.status !== "cancelled") return;

        const restarted: DownloadTask = {
          ...task,
          status: "queued",
          downloadedBytes: 0,
          speed: 0,
          error: undefined,
          completedAt: undefined,
          savedPath: undefined,
        };

        set({
          tasks: get().tasks.map((entry) =>
            entry.id === id ? restarted : entry,
          ),
        });

        if (task.source === "native") pumpNative();
        else ensureTicker();
      },

      removeTask: (id) =>
        set({ tasks: get().tasks.filter((task) => task.id !== id) }),

      clearCompleted: () =>
        set({
          tasks: get().tasks.filter(
            (task) => task.status !== "completed" && task.status !== "cancelled",
          ),
        }),
    }),
    {
      name: "wallflow-downloads",
      version: 1,
      partialize: (state) => ({ tasks: state.tasks }) as DownloadState,
      merge: (persisted, current) => {
        const saved = persisted as Partial<DownloadState> | undefined;
        return {
          ...current,
          ...saved,
          tasks: (saved?.tasks ?? []).map((task) =>
            task.status === "downloading"
              ? { ...task, status: "paused", speed: 0 }
              : task,
          ),
        };
      },
    },
  ),
);

useDownloadStore.persist.onFinishHydration(() => ensureTicker());
ensureTicker();

if (isTauriRuntime) {
  void listen<{
    id: string;
    downloadedBytes: number;
    totalBytes: number;
    speed: number;
  }>("download:progress", (event) => {
    const { id, downloadedBytes, totalBytes, speed } = event.payload;
    useDownloadStore.setState((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id && task.status !== "cancelled"
          ? {
              ...task,
              downloadedBytes,
              totalBytes: totalBytes || task.totalBytes,
              speed: task.status === "paused" ? 0 : speed,
            }
          : task,
      ),
    }));
  });

  void listen<{ id: string; path: string; bytes: number }>(
    "download:completed",
    (event) => {
      const { id, path, bytes } = event.payload;
      finishTask(id, path, bytes);
    },
  );
}
