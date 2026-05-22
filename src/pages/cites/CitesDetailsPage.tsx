import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { QrCode } from "lucide-react";
import { citesApi } from "@/api/endpoints";
import { BackendQrImage } from "@/components/BackendQrImage";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/shared/time";

export function CitesDetailsPage() {
  const { id = "" } = useParams();
  const citesQuery = useQuery({ queryKey: ["cites", id], queryFn: () => citesApi.details(id) });
  const cites = citesQuery.data;

  if (citesQuery.isLoading) {
    return (
      <div>
        <PageHeader title="CITES details" back />
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (!cites) return null;

  return (
    <div>
      <PageHeader title="CITES details" subtitle={cites.citesNumber} back />
      <Card className="mb-4">
        <BackendQrImage endpoint={`/api/cites-inbounds/${cites.id}/qrcode`} alt={`QR code for ${cites.citesNumber}`} showPrintButton />
      </Card>

      <Card className="mb-4">
        <div className="mb-4 flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Leather details</h2>
        </div>
        <Info label="Serial No" value={cites.serialNumber ?? String(cites.id)} />
        <Info label="CITES Number" value={cites.citesNumber} />
        <Info label="Leather Type" value={cites.leatherType} />
        <Info label="Species" value={cites.species ?? "Not specified"} />
        <Info label="Color" value={cites.color ?? "Not specified"} />
        <Info label="Quantity" value={String(cites.quantity)} />
        <Info label="Acquisition" value={cites.acquisitionType ?? "Not specified"} />
        <Info label="Source" value={cites.source ?? "Inbound"} />
        <Info label="Document" value={cites.documentType ?? "Not specified"} />
        <Info label="Date" value={formatDateTime(cites.date)} />
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Usage history</h2>
        {cites.usageHistories?.length ? (
          <div className="space-y-2">
            {cites.usageHistories.map((history) => (
              <div key={`${history.productionId}-${history.outboundSerialNumber}`} className="rounded-2xl bg-muted-soft p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Outbound #{history.outboundSerialNumber}</p>
                  <p className="text-xs text-muted">{formatDateTime(history.usedDate)}</p>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {history.productCode} · {history.craftsmanName} · {history.quantityUsed} {history.unitOfMeasureName}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-muted-soft p-3 text-sm leading-6 text-muted">No usage history available.</p>
        )}
      </Card>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-2 flex justify-between gap-4 rounded-2xl bg-muted-soft px-3 py-2 text-sm">
      <span className="font-medium text-muted">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  );
}
