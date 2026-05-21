import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { Download, History, Printer, QrCode, Share2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { QrPreview, QrPrintLabel } from "@/components/QrPrintLabel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/utils";
import { mespectaApi } from "@/api/mespectaApi";

export function CitesDetailsPage() {
  const { id = "" } = useParams();
  const { data: cites, isLoading } = useQuery({ queryKey: ["cites", id], queryFn: () => mespectaApi.citesDetails(id) });
  const { data: qrCodeUrl } = useQuery({
    queryKey: ["cites-qr", id],
    queryFn: () => mespectaApi.citesQrCodeUrl(id),
    enabled: Boolean(id),
  });

  return (
    <>
      <div className="screen-only">
        <AppHeader title="CITES Details" subtitle={id} back />
      </div>
      <div className="screen-only space-y-5 px-5">
        {isLoading || !cites ? (
          <>
            <Skeleton className="h-56" />
            <Skeleton className="h-32" />
          </>
        ) : (
          <>
            <Card className="p-4">
              <p className="text-xs font-bold uppercase text-slate-400">CITES Number</p>
              <h2 className="mt-1 text-2xl font-black text-slate-950">{cites.citesNumber}</h2>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Info label="Leather Type" value={cites.leatherType} />
                <Info label="Species" value={cites.species} />
                <Info label="Quantity" value={`${cites.quantity} units`} />
                <Info label="Date" value={formatDateTime(cites.date)} />
                <Info label="Source" value={cites.source} wide />
                <Info label="Import Details" value={cites.importDetails} wide />
              </div>
            </Card>

            <Card className="p-4">
              <h2 className="text-lg font-black">QR Code</h2>
              <div className="mt-4 flex aspect-square items-center justify-center rounded-[24px] bg-slate-100 text-primary">
                <QrPreview qrCodeUrl={qrCodeUrl} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Link to={`/print/cites/${id}`} className="block">
                  <Button type="button" variant="secondary" className="w-full"><Printer size={18} /> Print</Button>
                </Link>
                <Button type="button" variant="secondary"><Share2 size={18} /> Share</Button>
                <Button type="button" variant="secondary"><Download size={18} /> Save</Button>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2">
                <History className="text-primary" size={21} />
                <h2 className="text-lg font-black">History</h2>
              </div>
              <div className="mt-4 space-y-3">
                <HistoryRow title="Inbound registered" value={formatDateTime(cites.date)} />
                <HistoryRow title="QR generated" value="Traceability label active" />
                <HistoryRow title="Available for production" value="Leather lot ready" />
              </div>
            </Card>
          </>
        )}
      </div>
      {cites ? (
        <QrPrintLabel
          title="CITES QR"
          subtitle={cites.citesNumber}
          qrCodeUrl={qrCodeUrl}
          rows={[
            { label: "Leather", value: cites.leatherType },
            { label: "Species", value: cites.species },
            { label: "Quantity", value: `${cites.quantity} units` },
          ]}
        />
      ) : null}
    </>
  );
}

function Info({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function HistoryRow({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <p className="font-bold text-slate-900">{title}</p>
      <p className="mt-1 text-sm font-semibold text-slate-500">{value}</p>
    </div>
  );
}
