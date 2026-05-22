import { cn } from "@/shared/cn";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-app bg-white p-4 shadow-soft ring-1 ring-border/70", className)} {...props} />;
}
