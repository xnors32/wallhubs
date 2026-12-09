import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/use-toast-store";

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-24 left-3 z-[90] flex w-[calc(100vw-24px)] max-w-[340px] flex-col gap-2 sm:bottom-5 sm:left-5">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="glass-strong pointer-events-auto flex items-center gap-3 overflow-hidden rounded-2xl px-3 py-2.5"
          >
            {toast.image ? (
              <img
                src={toast.image}
                alt=""
                className="h-9 w-9 shrink-0 rounded-lg border border-white/10 object-cover"
              />
            ) : (
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-lg border",
                  toast.tone === "success"
                    ? "border-mint/25 bg-mint/10 text-mint"
                    : toast.tone === "error"
                      ? "border-rose/25 bg-rose/10 text-rose"
                      : "border-white/10 bg-white/[0.05] text-mist-300",
                )}
              >
                {toast.tone === "error" ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-mist-100">
                {toast.title}
              </p>
              {toast.description && (
                <p className="truncate text-[11px] text-mist-500">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              onClick={() => dismiss(toast.id)}
              className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-mist-600 transition-colors hover:bg-white/[0.06] hover:text-mist-200"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
