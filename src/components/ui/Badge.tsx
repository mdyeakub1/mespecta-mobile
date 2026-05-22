import { cn } from "@/shared/cn";
import type { ProductionStatus } from "@/types";

const statusClasses: Record<ProductionStatus, string> = {
  active: "bg-success/10 text-success",
  in_progress: "bg-success/10 text-success",
  paused: "bg-warning/10 text-warning",
  completed: "bg-primary-soft text-primary",
};

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold", className)}>{children}</span>;
}

export function StatusBadge({ status }: { status: ProductionStatus }) {
  const label = status.replace("_", " ");
  return <Badge className={statusClasses[status]}>{label}</Badge>;
}
