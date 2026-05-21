import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircle2, Eye, Pause, Play } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { LiveTimer } from "@/components/LiveTimer";
import { useToast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/utils";
import { mespectaApi } from "@/api/mespectaApi";
import type { Production, ProductionStatus } from "@/types/domain";

const filters = ["all", "active", "in_progress", "paused", "completed"] as const;

export function ProductionsPage() {
  const queryClient = useQueryClient();
  const showToast = useToast((state) => state.show);
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const { data, isLoading } = useQuery({ queryKey: ["productions"], queryFn: mespectaApi.productions, refetchInterval: 5000 });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "pause" | "resume" | "complete" }) => {
      if (action === "pause") return mespectaApi.pauseProduction(id);
      if (action === "resume") return mespectaApi.resumeProduction(id);
      return mespectaApi.completeProduction(id);
    },
    onSuccess: () => {
      showToast("Production updated", "success");
      queryClient.invalidateQueries({ queryKey: ["productions"] });
    },
  });

  const productions = (data ?? []).filter((item) => filter === "all" || item.status === filter);

  return (
    <>
      <AppHeader title="Production" subtitle="My production activities" />
      <div className="space-y-4 px-5">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${filter === item ? "bg-primary text-white" : "bg-white text-slate-600"}`}
            >
              {labelForStatus(item)}
            </button>
          ))}
        </div>

        {isLoading ? Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-44" />) : null}
        {!isLoading && productions.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-lg font-black">No productions found</p>
            <p className="mt-2 text-sm font-semibold text-slate-500">Start a new QR-based production to see it here.</p>
          </Card>
        ) : null}
        {productions.map((production) => (
          <ProductionCard
            key={production.id}
            production={production}
            busy={actionMutation.isPending}
            onAction={(action) => actionMutation.mutate({ id: production.id, action })}
          />
        ))}
      </div>
    </>
  );
}

function ProductionCard({ production, busy, onAction }: { production: Production; busy: boolean; onAction: (action: "pause" | "resume" | "complete") => void }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <img src={production.product.imageUrl} alt="" className="h-16 w-16 rounded-2xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="truncate font-black text-slate-950">{production.product.name}</h2>
            <StatusBadge status={production.status} />
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-500">{production.craftsmanName}</p>
          <p className="mt-1 text-xs font-bold text-slate-400">{production.cites.citesNumber}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase text-slate-400">Started</p>
          <p className="mt-1 text-sm font-bold text-slate-700">{formatDateTime(production.startedAt)}</p>
        </div>
        <LiveTimer production={production} compact />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        <Link to={`/productions/${production.id}`} className="col-span-1">
          <Button type="button" variant="secondary" size="icon" className="w-full" aria-label="View details">
            <Eye size={19} />
          </Button>
        </Link>
        {production.status === "paused" ? (
          <Button type="button" className="col-span-1" variant="success" size="icon" disabled={busy} onClick={() => onAction("resume")} aria-label="Resume">
            <Play size={19} />
          </Button>
        ) : production.status !== "completed" ? (
          <Button type="button" className="col-span-1" variant="warning" size="icon" disabled={busy} onClick={() => onAction("pause")} aria-label="Pause">
            <Pause size={19} />
          </Button>
        ) : null}
        {production.status !== "completed" ? (
          <Button type="button" className="col-span-2" variant="primary" disabled={busy} onClick={() => onAction("complete")}>
            <CheckCircle2 size={18} /> Complete
          </Button>
        ) : (
          <div className="col-span-3 rounded-2xl bg-blue-50 px-4 py-3 text-center text-sm font-bold text-primary">Completed</div>
        )}
      </div>
    </Card>
  );
}

function labelForStatus(status: "all" | ProductionStatus) {
  if (status === "all") return "All";
  if (status === "in_progress") return "In Progress";
  return status[0].toUpperCase() + status.slice(1);
}
