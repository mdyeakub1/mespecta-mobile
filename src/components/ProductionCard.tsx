import { Link } from "react-router-dom";
import { Pause, Play, SquareCheckBig, Timer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { useLiveProductionTimer } from "@/hooks/useLiveProductionTimer";
import { formatDateTime } from "@/shared/time";
import { productionProductLabel } from "@/shared/product";
import type { Production } from "@/types";

type ProductionCardProps = {
  production: Production;
  canManage?: boolean;
  pendingAction?: "pause" | "resume" | "complete";
  onPause?: (production: Production) => void;
  onResume?: (production: Production) => void;
  onComplete?: (production: Production) => void;
};

export function ProductionCard({ production, canManage = true, pendingAction, onPause, onResume, onComplete }: ProductionCardProps) {
  const timer = useLiveProductionTimer(production);
  const isPaused = production.status === "paused";
  const isCompleted = production.status === "completed";

  return (
    <Card className="p-3">
      <Link to={`/productions/${production.id}`} className="block">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold">{productionProductLabel(production)}</h3>
            <p className="mt-1 text-sm text-muted">
              Outbound #{production.outboundSerialNumber ?? production.id} - {production.productionType ?? "Production"}
            </p>
          </div>
          <StatusBadge status={production.status} />
        </div>

        <div className="space-y-2 border-y border-border/70 py-3 text-sm">
          <InfoRow label="Started" value={formatDateTime(production.startedAt)} />
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted">Live timer</span>
            <span className="flex items-center gap-1 font-mono font-semibold text-primary">
              <Timer className="h-4 w-4" />
              {timer.display}
            </span>
          </div>
          <InfoRow label="CITES" value={`#${production.citesInboundSerialNo ?? "-"} - ${production.citesNumber}`} />
        </div>

        <p className="mt-2 text-xs text-muted">
          {[production.leatherType ?? "Leather", production.color ?? "Color N/A", production.craftsmanName ?? "Craftsman"].join(" - ")}
        </p>
      </Link>

      {canManage && !isCompleted ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {isPaused ? (
            <Button variant="success" size="sm" isLoading={pendingAction === "resume" || pendingAction === "pause"} disabled={Boolean(pendingAction)} onClick={() => onResume?.(production)}>
              <Play className="h-4 w-4" />
              Resume
            </Button>
          ) : (
            <Button variant="secondary" size="sm" isLoading={pendingAction === "pause" || pendingAction === "resume"} disabled={Boolean(pendingAction)} onClick={() => onPause?.(production)}>
              <Pause className="h-4 w-4" />
              Pause
            </Button>
          )}
          <Link
            to={`/productions/${production.id}`}
            className="inline-flex min-h-10 items-center justify-center rounded-2xl bg-white px-4 text-sm font-semibold text-foreground shadow-soft ring-1 ring-border transition active:scale-[0.98]"
          >
            Details
          </Link>
          <Button variant="primary" size="sm" isLoading={pendingAction === "complete"} disabled={Boolean(pendingAction)} onClick={() => onComplete?.(production)}>
            <SquareCheckBig className="h-4 w-4" />
            Done
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className="truncate text-right font-medium">{value}</span>
    </div>
  );
}
