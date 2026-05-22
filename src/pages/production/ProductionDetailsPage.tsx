import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { Pause, Play, QrCode, SquareCheckBig } from "lucide-react";
import { productionApi } from "@/api/endpoints";
import { BackendQrImage } from "@/components/BackendQrImage";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLiveProductionTimer } from "@/hooks/useLiveProductionTimer";
import { formatDateTime, formatDuration } from "@/shared/time";
import { productionProductLabel } from "@/shared/product";
import { queryClient } from "@/shared/queryClient";
import { useToastStore } from "@/stores/toastStore";
import { useIsAdmin } from "@/hooks/useIsAdmin";

export function ProductionDetailsPage() {
  const { id = "" } = useParams();
  const isAdmin = useIsAdmin();
  const pushToast = useToastStore((state) => state.push);
  const [pendingAction, setPendingAction] = useState<"pause" | "resume" | "complete" | null>(null);
  const productionQuery = useQuery({ queryKey: ["production", id], queryFn: () => productionApi.details(id), refetchInterval: 10_000 });
  const production = productionQuery.data;
  const timer = useLiveProductionTimer(production);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["production", id] });
    void queryClient.invalidateQueries({ queryKey: ["productions-list"] });
    void queryClient.invalidateQueries({ queryKey: ["home-productions"] });
  };
  const updateStatus = (status: "paused" | "in_progress" | "completed") => {
    queryClient.setQueryData(["production", id], (current: any) =>
      current ? { ...current, status, completedAt: status === "completed" ? new Date().toISOString() : current.completedAt } : current,
    );
  };

  const pause = useMutation({
    mutationFn: async () => {
      const reason = window.prompt("Pause reason");
      if (!reason?.trim()) throw new Error("Pause reason is required");
      setPendingAction("pause");
      updateStatus("paused");
      return productionApi.pause(id, reason);
    },
    onSuccess: () => {
      pushToast({ kind: "success", title: "Production paused" });
      invalidate();
    },
    onError: () => {
      pushToast({ kind: "error", title: "Pause cancelled", description: "A pause reason is required." });
      invalidate();
    },
    onSettled: () => setPendingAction(null),
  });
  const resume = useMutation({
    mutationFn: () => productionApi.resume(id),
    onMutate: () => {
      setPendingAction("resume");
      updateStatus("in_progress");
    },
    onSuccess: invalidate,
    onSettled: () => setPendingAction(null),
  });
  const complete = useMutation({
    mutationFn: () => productionApi.complete(id),
    onMutate: () => {
      setPendingAction("complete");
      updateStatus("completed");
    },
    onSuccess: invalidate,
    onSettled: () => setPendingAction(null),
  });

  if (productionQuery.isLoading) {
    return (
      <div>
        <PageHeader title="Production details" back />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!production) return null;

  return (
    <div>
      <PageHeader title="Production details" subtitle={`Production #${production.id}`} back />
      <Card className="mb-4 text-center">
        <div className="mx-auto mb-3 flex h-3 w-3 rounded-full bg-success shadow-[0_0_0_8px_rgba(18,183,106,0.12)]" />
        <StatusBadge status={production.status} />
        <p className="mt-4 text-5xl font-black tracking-normal">{timer.display}</p>
        <p className="mt-2 text-sm font-semibold text-muted">Backend-driven active production time</p>
      </Card>

      {!isAdmin && production.status !== "completed" ? (
        <div className="mb-4 grid grid-cols-3 gap-2">
          {production.status === "paused" ? (
            <Button variant="success" isLoading={pendingAction === "resume" || pendingAction === "pause"} disabled={Boolean(pendingAction)} onClick={() => resume.mutate()}>
              <Play className="h-4 w-4" />
              Resume
            </Button>
          ) : (
            <Button variant="secondary" isLoading={pendingAction === "pause" || pendingAction === "resume"} disabled={Boolean(pendingAction)} onClick={() => pause.mutate()}>
              <Pause className="h-4 w-4" />
              Pause
            </Button>
          )}
          <Button variant="primary" className="col-span-2" isLoading={pendingAction === "complete"} disabled={Boolean(pendingAction)} onClick={() => complete.mutate()}>
            <SquareCheckBig className="h-4 w-4" />
            Complete Production
          </Button>
        </div>
      ) : null}

      <Section title="Production Information">
        <Info label="Outbound Serial" value={production.outboundSerialNumber ?? String(production.id)} />
        <Info label="Product" value={productionProductLabel(production)} />
        <Info label="Type" value={production.productionType ?? "Production"} />
        <Info label="Craftsman" value={production.craftsmanName ?? "Assigned worker"} />
        <Info label="Started" value={formatDateTime(production.startedAt)} />
      </Section>

      <Section title="Timer Analytics">
        <Info label="Live Time" value={timer.display} />
        <Info label="Working Hours" value={production.totalWorkingHours != null ? `${production.totalWorkingHours} h` : "Not recorded"} />
        <Info label="Pause Duration" value={formatDuration(production.pauseSeconds ?? 0)} />
        <Info label="Resume Count" value={String(production.resumeCount ?? 0)} />
        <Info label="Completion Time" value={formatDateTime(production.completedAt)} />
      </Section>

      <Section title="CITES Information">
        <Info label="CITES Serial" value={production.citesInboundSerialNo ?? "Not recorded"} />
        <Info label="CITES Number" value={production.citesNumber} />
        <Info label="Leather" value={production.leatherType ?? "Not available"} />
        <Info label="Color" value={production.color ?? "Not available"} />
      </Section>

      <Section title="Outbound Information">
        <Info label="Reason" value={production.outboundReasonName ?? "Not available"} />
        <Info label="Document" value={production.outgoingDocumentTypeName ?? "Not available"} />
        <Info label="Destination" value={production.destinationName ?? "Not available"} />
        {production.productionType === "Sold" ? <Info label="Customer" value={production.customerName ?? "Not available"} /> : null}
        {production.orderId ? <Info label="Order ID" value={production.orderId} /> : null}
        {production.description ? <Info label="Description" value={production.description} /> : null}
      </Section>

      <Section title="Work Logs">
        {production.workLogs?.length ? (
          <div className="space-y-2">
            {production.workLogs.map((log, index) => (
              <div key={log.id ?? index} className="rounded-2xl bg-muted-soft p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">Log {index + 1}</span>
                  <span className="text-muted">{log.hoursWorked ?? 0} h</span>
                </div>
                <p className="mt-1 text-xs text-muted">{formatDateTime(log.startTime)} - {log.endTime ? formatDateTime(log.endTime) : "Running"}</p>
                {log.pauseReason ? <p className="mt-1 text-xs text-warning">Pause: {log.pauseReason}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-muted-soft p-3 text-sm text-muted">No work logs recorded.</p>
        )}
      </Section>

      <Card className="mb-4">
        <div className="mb-4 flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-black">Production QR</h2>
        </div>
        <BackendQrImage endpoint={`/api/productions/${production.id}/qrcode`} alt={`QR code for production ${production.id}`} showPrintButton />
      </Card>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="mb-4">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="space-y-2">{children}</div>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 rounded-2xl bg-muted-soft px-3 py-2 text-sm">
      <span className="font-medium text-muted">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  );
}
