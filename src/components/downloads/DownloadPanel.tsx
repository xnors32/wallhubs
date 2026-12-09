import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn, formatBytes } from "@/lib/utils";
import { useDownloadStore } from "@/stores/use-download-store";
import type { DownloadTask } from "@/types";

function ProgressRing({ value }: { value: number }) {
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 -rotate-90">
      <circle
        cx="12"
        cy="12"
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="2.4"
      />
      <circle
        cx="12"
        cy="12"
        r={radius}
        fill="none"
        stroke="#97a7ff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - Math.min(value, 1))}
        className="transition-[stroke-dashoffset] duration-300"
      />
    </svg>
  );
}

function statusLine(task: DownloadTask) {
  switch (task.status) {
    case "queued":
      return "Waiting in queue";
    case "downloading":
      return `${formatBytes(task.speed)}/s · ${formatBytes(
        task.totalBytes - task.downloadedBytes,
      )} left`;
    case "paused":
      return "Paused";
    case "completed":
      return "Saved";
    case "cancelled":
      return "Cancelled";
    case "failed":
      return task.error ?? "Failed";
  }
}

function statusColor(task: DownloadTask) {
  switch (task.status) {
    case "downloading":
      return "text-accent";
    case "completed":
      return "text-mint";
    case "paused":
      return "text-sand";
    case "failed":
      return "text-rose";
    default:
      return "text-mist-500";
  }
}

function TaskRow({ task }: { task: DownloadTask }) {
  const { pause, resume, cancel, retry, removeTask } = useDownloadStore();
  const progress =
    task.totalBytes > 0 ? task.downloadedBytes / task.totalBytes : 0;
  const active = task.status === "downloading";

  return (
    <div className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/[0.035]">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/[0.08] bg-ink-800">
        <img
          src={task.wallpaper.thumbnailUrl}
          alt=""
          className={cn(
            "h-full w-full object-cover",
            (task.status === "paused" || task.status === "cancelled") &&
              "opacity-50",
          )}
        />
        {task.status === "completed" && (
          <span className="absolute inset-0 grid place-items-center bg-black/45 text-mint">
            <Check className="h-4 w-4" strokeWidth={2.6} />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[12px] font-medium text-mist-200">
            {task.wallpaper.title}
          </p>
          <span className="shrink-0 text-[10px] tabular-nums text-mist-600">
            {Math.round(progress * 100)}%
          </span>
        </div>
        <p className={cn("mt-0.5 truncate text-[10.5px]", statusColor(task))}>
          {statusLine(task)}
        </p>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.07]">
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
      </div>

      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        {active && (
          <button
            onClick={() => pause(task.id)}
            className="grid h-6 w-6 place-items-center rounded-md text-mist-500 hover:bg-white/[0.08] hover:text-mist-100"
            aria-label="Pause download"
          >
            <Pause className="h-3 w-3" />
          </button>
        )}
        {(task.status === "paused" || task.status === "queued") && (
          <button
            onClick={() => resume(task.id)}
            className="grid h-6 w-6 place-items-center rounded-md text-mist-500 hover:bg-white/[0.08] hover:text-mist-100"
            aria-label="Resume download"
          >
            <Play className="h-3 w-3" />
          </button>
        )}
        {task.status === "failed" && (
          <button
            onClick={() => retry(task.id)}
            className="grid h-6 w-6 place-items-center rounded-md text-mist-500 hover:bg-white/[0.08] hover:text-mist-100"
            aria-label="Retry download"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        )}
        <button
          onClick={() =>
            task.status === "completed" || task.status === "cancelled"
              ? removeTask(task.id)
              : cancel(task.id)
          }
          className="grid h-6 w-6 place-items-center rounded-md text-mist-500 hover:bg-white/[0.08] hover:text-mist-100"
          aria-label="Remove or cancel download"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

export function DownloadPanel() {
  const tasks = useDownloadStore((state) => state.tasks);
  const [open, setOpen] = useState(false);
  const previousCount = useRef(tasks.length);
  const autoOpened = useRef(false);

  const active = tasks.filter((task) =>
    ["queued", "downloading", "paused"].includes(task.status),
  );
  const progress =
    active.length > 0
      ? active.reduce(
          (sum, task) =>
            sum + (task.totalBytes ? task.downloadedBytes / task.totalBytes : 0),
          0,
        ) / active.length
      : 0;

  useEffect(() => {
    if (tasks.length > previousCount.current) {
      autoOpened.current = true;
      setOpen(true);
    }
    previousCount.current = tasks.length;
  }, [tasks.length]);

  useEffect(() => {
    if (tasks.length === 0) setOpen(false);
  }, [tasks.length]);

  // Tuck the panel away once an auto-opened queue has settled.
  useEffect(() => {
    if (!open || !autoOpened.current || active.length > 0) return;
    const timer = window.setTimeout(() => {
      setOpen(false);
      autoOpened.current = false;
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [open, active.length]);

  const collapse = () => {
    autoOpened.current = false;
    setOpen(false);
  };

  const visible = tasks.slice(0, 6);

  return (
    <AnimatePresence>
      {(active.length > 0 || open) && tasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="fixed bottom-24 right-3 z-50 w-[calc(100vw-24px)] max-w-[372px] sm:bottom-5 sm:right-5"
        >
          {!open ? (
            <button
              onClick={() => {
                autoOpened.current = false;
                setOpen(true);
              }}
              className="glass-strong ml-auto flex h-12 items-center gap-2.5 rounded-2xl px-3.5 text-left transition-transform hover:scale-[1.02]"
            >
              <ProgressRing value={progress} />
              <span className="text-[12px] font-medium text-mist-200">
                {active.length > 0
                  ? `${active.length} downloading`
                  : `${tasks.length} download${tasks.length > 1 ? "s" : ""}`}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-mist-500" />
            </button>
          ) : (
            <div className="glass-strong overflow-hidden rounded-2xl">
              <div className="flex items-center gap-2 border-b border-white/[0.06] px-3.5 py-2.5">
                <ProgressRing value={progress} />
                <div className="flex-1">
                  <p className="text-[12.5px] font-medium text-mist-100">
                    Downloads
                  </p>
                  <p className="text-[10px] text-mist-500">
                    {active.length > 0
                      ? `${active.length} active · ${Math.round(progress * 100)}%`
                      : "All caught up"}
                  </p>
                </div>
                <Link
                  to="/downloads"
                  className="grid h-7 w-7 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
                  aria-label="Open download manager"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <button
                  onClick={collapse}
                  className="grid h-7 w-7 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
                  aria-label="Collapse downloads"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[300px] space-y-0.5 overflow-y-auto p-1.5">
                {visible.map((task) => (
                  <TaskRow key={task.id} task={task} />
                ))}
              </div>

              {tasks.length > visible.length && (
                <div className="border-t border-white/[0.06] px-3.5 py-2">
                  <Link
                    to="/downloads"
                    className="text-[11px] text-mist-500 transition-colors hover:text-mist-200"
                  >
                    View all {tasks.length} downloads →
                  </Link>
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
