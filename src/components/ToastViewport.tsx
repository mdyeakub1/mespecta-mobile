import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useToastStore } from "@/stores/toastStore";
import { cn } from "@/shared/cn";

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

export function ToastViewport() {
  const { toasts, remove } = useToastStore();

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto flex w-full max-w-[430px] flex-col gap-2 px-4">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.kind];
          return (
            <motion.button
              key={toast.id}
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              onClick={() => remove(toast.id)}
              className="pointer-events-auto rounded-2xl bg-white p-4 text-left shadow-lift ring-1 ring-border"
            >
              <div className="flex gap-3">
                <Icon
                  className={cn(
                    "mt-0.5 h-5 w-5",
                    toast.kind === "success" && "text-success",
                    toast.kind === "error" && "text-danger",
                    toast.kind === "info" && "text-primary",
                  )}
                />
                <div>
                  <p className="font-semibold">{toast.title}</p>
                  {toast.description ? <p className="mt-0.5 text-sm text-muted">{toast.description}</p> : null}
                </div>
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
