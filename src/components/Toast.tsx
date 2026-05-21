import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { create } from "zustand";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "info";

interface ToastState {
  message: string | null;
  type: ToastType;
  show: (message: string, type?: ToastType) => void;
}

export const useToast = create<ToastState>((set) => ({
  message: null,
  type: "info",
  show: (message, type = "info") => {
    set({ message, type });
    window.setTimeout(() => set({ message: null }), 2800);
  },
}));

export function ToastHost() {
  const { message, type } = useToast();
  const Icon = type === "success" ? CheckCircle2 : type === "error" ? XCircle : Info;

  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          className="pointer-events-none fixed inset-x-4 bottom-24 z-50"
        >
          <div
            className={cn(
              "mx-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-native",
              type === "success" && "bg-emerald-600",
              type === "error" && "bg-red-600",
              type === "info" && "bg-slate-900",
            )}
          >
            <Icon size={20} />
            <span>{message}</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
