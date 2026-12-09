import { create } from "zustand";
import { persist } from "zustand/middleware";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { filenameFor } from "@/lib/utils";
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

function ensureTicker() {
  if (ticker !== null) return;
  ticker = window.setInterval(() => {
    const { tasks } = useDownloadStore.getState();
    const maxConcurrent = useSettingsStore.getState().settings.maxConcurrent;
    const activeCount = tasks.filter(
      (task) => task.status === "downloading" && task.source !== "native",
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
  }, 400);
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
}

export const useDownloadStore = create<DownloadState>()(
  persist(
    (set, get) => ({
      tasks: [],

      startDownload: (wallpaper) => {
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

        const task: DownloadTask = {
          id: crypto.randomUUID(),
          wallpaper,
          status: isTauriRuntime ? "downloading" : "queued",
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
          const settings = useSettingsStore.getState().settings;
          const fileName = filenameFor(wallpaper, settings.filenameTemplate);

          void invoke<string>("download_wallpaper", {
            id: task.id,
            url: wallpaper.originalUrl,
            fileName,
            downloadDir: settings.downloadDir,
            duplicateHandling: settings.duplicateHandling,
          })
            .then((path) => finishTask(task.id, path, wallpaper.fileSize))
            .catch((error: unknown) => {
              useDownloadStore.setState((state) => ({
                tasks: state.tasks.map((entry) =>
                  entry.id === task.id
                    ? {
                        ...entry,
                        status: "failed",
                        speed: 0,
                        error: String(error),
                      }
                    : entry,
                ),
              }));
              useToastStore.getState().push({
                title: "Download failed",
                description: wallpaper.title,
                tone: "error",
              });
            });
          return;
        }

        ensureTicker();
      },

      pause: (id) =>
        set({
          tasks: get().tasks.map((task) =>
            task.id === id ? { ...task, status: "paused", speed: 0 } : task,
          ),
        }),

      resume: (id) =>
        set({
          tasks: get().tasks.map((task) =>
            task.id === id ? { ...task, status: "queued" } : task,
          ),
        }),

      cancel: (id) =>
        set({
          tasks: get().tasks.map((task) =>
            task.id === id ? { ...task, status: "cancelled", speed: 0 } : task,
          ),
        }),

      retry: (id) =>
        set({
          tasks: get().tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  status: "queued",
                  downloadedBytes: 0,
                  speed: 0,
                  error: undefined,
                }
              : task,
          ),
        }),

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
