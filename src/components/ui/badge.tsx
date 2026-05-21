import { cn } from "@/lib/utils";
import type { ProductionStatus } from "@/types/domain";

const statusStyles: Record<ProductionStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  in_progress: "bg-blue-50 text-blue-700 ring-blue-200",
  paused: "bg-orange-50 text-orange-700 ring-orange-200",
  completed: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function StatusBadge({ status }: { status: ProductionStatus }) {
  const label = status === "in_progress" ? "In Progress" : status[0].toUpperCase() + status.slice(1);
  return <span className={cn("rounded-full px-3 py-1 text-xs font-bold ring-1", statusStyles[status])}>{label}</span>;
}

export function Pill({ className, children }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600", className)}>{children}</span>;
}
