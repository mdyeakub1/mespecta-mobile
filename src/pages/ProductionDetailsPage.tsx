import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Download, Pause, Play, Printer, QrCode, Share2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { LiveTimer } from "@/components/LiveTimer";
import { QrPreview, QrPrintLabel } from "@/components/QrPrintLabel";
import { useToast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pill, StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime, formatDuration } from "@/lib/utils";
import { getActiveSeconds, getPausedSeconds, getTotalSeconds } from "@/lib/timer";
import { mespectaApi } from "@/api/mespectaApi";

export function ProductionDetailsPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const showToast = useToast((state) => state.show);
  const { data: production, isLoading } = useQuery({ queryKey: ["production", id], queryFn: () => mespectaApi.productionDetails(id), refetchInterval: 5000 });
  const { data: qrCodeUrl } = useQuery({
    queryKey: ["production-qr", id],
    queryFn: () => mespectaApi.productionQrCodeUrl(id),
    enabled: Boolean(id),
  });

  const actionMutation = useMutation({
    mutationFn: (action: "pause" | "resume" | "complete") => {
      if (action === "pause") return mespectaApi.pauseProduction(id);
      if (action === "resume") return mespectaApi.resumeProduction(id);
      return mespectaApi.completeProduction(id);
    },
    onSuccess: () => {
      showToast("Production updated", "success");
      queryClient.invalidateQueries({ queryKey: ["production", id] });
      queryClient.invalidateQueries({ queryKey: ["productions"] });
    },
  });

  return (
    <>
      <div className="screen-only">
        <AppHeader title="Production Details" subtitle={id} back />
      </div>
      <div className="screen-only space-y-5 px-5">
        {isLoading || !production ? (
          <>
            <Skeleton className="h-48" />
            <Skeleton className="h-32" />
          </>
        ) : (
          <>
            <LiveTimer production={production} />
            <div className="grid grid-cols-2 gap-3">
              {production.status === "paused" ? (
                <Button variant="success" size="lg" disabled={actionMutation.isPending} onClick={() => actionMutation.mutate("resume")}>
                  <Play size={20} /> Resume
                </Button>
              ) : production.status !== "completed" ? (
                <Button variant="warning" size="lg" disabled={actionMutation.isPending} onClick={() => actionMutation.mutate("pause")}>
                  <Pause size={20} /> Pause
                </Button>
              ) : null}
              {production.status !== "completed" ? (
                <Button size="lg" disabled={actionMutation.isPending} onClick={() => actionMutation.mutate("complete")}>
                  <CheckCircle2 size={20} /> Complete
                </Button>
              ) : null}
            </div>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">Production Information</h2>
                <StatusBadge status={production.status} />
              </div>
              <Info label="Craftsman" value={production.craftsmanName} />
              <Info label="Started" value={formatDateTime(production.startedAt)} />
              <Info label="Completed" value={formatDateTime(production.completedAt)} />
            </Card>

            <Card className="p-4">
              <h2 className="text-lg font-black">Timer Analytics</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Metric label="Total" value={formatDuration(getTotalSeconds(production))} />
                <Metric label="Active" value={formatDuration(getActiveSeconds(production))} />
                <Metric label="Paused" value={formatDuration(getPausedSeconds(production.pauseHistory))} />
                <Metric label="Resumes" value={String(production.resumeCount)} />
              </div>
            </Card>

            <Card className="p-4">
              <h2 className="text-lg font-black">Product Information</h2>
              <div className="mt-4 flex items-center gap-3">
                <img src={production.product.imageUrl} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                <div>
                  <p className="font-black">{production.product.name}</p>
                  <p className="text-sm font-semibold text-slate-500">{production.product.category}</p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h2 className="text-lg font-black">CITES Information</h2>
              <Info label="CITES Number" value={production.cites.citesNumber} />
              <Info label="Leather" value={`${production.cites.leatherType} · ${production.cites.species}`} />
              <Info label="Source" value={production.cites.source} />
            </Card>

            <Card className="p-4">
              <h2 className="text-lg font-black">Timeline</h2>
              <div className="mt-4 space-y-3">
                <Timeline label="Started" value={formatDateTime(production.startedAt)} />
                {production.pauseHistory.map((pause, index) => (
                  <div key={`${pause.pausedAt}-${index}`} className="space-y-3">
                    <Timeline label="Paused" value={formatDateTime(pause.pausedAt)} tone="warning" />
                    {pause.resumedAt ? <Timeline label="Resumed" value={formatDateTime(pause.resumedAt)} tone="success" /> : null}
                  </div>
                ))}
                {production.completedAt ? <Timeline label="Completed" value={formatDateTime(production.completedAt)} tone="primary" /> : null}
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">Production QR</h2>
                <Pill>API QR</Pill>
              </div>
              <div className="mt-4 flex aspect-square items-center justify-center rounded-[24px] bg-slate-100 text-primary">
                <QrPreview qrCodeUrl={qrCodeUrl} />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                <Button type="button" variant="secondary" size="icon" className="w-full" aria-label="View QR">
                  <QrCode size={19} />
                </Button>
                <Link to={`/print/productions/${id}`} className="block">
                  <Button type="button" variant="secondary" size="icon" className="w-full" aria-label="Print QR">
                    <Printer size={19} />
                  </Button>
                </Link>
                <Button type="button" variant="secondary" size="icon" className="w-full" aria-label="Share QR">
                  <Share2 size={19} />
                </Button>
                <Button type="button" variant="secondary" size="icon" className="w-full" aria-label="Download QR">
                  <Download size={19} />
                </Button>
              </div>
            </Card>
          </>
        )}
      </div>
      {production ? (
        <QrPrintLabel
          title="Production QR"
          subtitle={production.id}
          qrCodeUrl={qrCodeUrl}
          rows={[
            { label: "Product", value: production.product.name },
            { label: "CITES", value: production.cites.citesNumber },
            { label: "Worker", value: production.craftsmanName },
          ]}
        />
      ) : null}
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-2 font-mono text-lg font-black text-slate-900">{value}</p>
    </div>
  );
}

function Timeline({ label, value, tone = "neutral" }: { label: string; value: string; tone?: "neutral" | "warning" | "success" | "primary" }) {
  const color = tone === "warning" ? "bg-orange-500" : tone === "success" ? "bg-emerald-500" : tone === "primary" ? "bg-primary" : "bg-slate-400";
  return (
    <div className="flex gap-3">
      <span className={`mt-1 h-3 w-3 rounded-full ${color}`} />
      <div>
        <p className="font-bold text-slate-900">{label}</p>
        <p className="text-sm font-semibold text-slate-500">{value}</p>
      </div>
    </div>
  );
}
