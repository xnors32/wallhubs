import { create } from "zustand";
import type { ToastMessage } from "@/types";

interface ToastState {
  toasts: ToastMessage[];
  push: (toast: Omit<ToastMessage, "id">) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (toast) => {
    const id = crypto.randomUUID();
    set({ toasts: [...get().toasts, { ...toast, id }] });
    window.setTimeout(() => {
      set({ toasts: get().toasts.filter((entry) => entry.id !== id) });
    }, 3600);
  },
  dismiss: (id) =>
    set({ toasts: get().toasts.filter((entry) => entry.id !== id) }),
}));
