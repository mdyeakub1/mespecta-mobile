import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Printer, QrCode } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { QrPreview, QrPrintLabel } from "@/components/QrPrintLabel";
import { useToast } from "@/components/Toast";
import { mespectaApi } from "@/api/mespectaApi";

export function CitesQrPrintPage() {
  const { id = "" } = useParams();
  const showToast = useToast((state) => state.show);
  const { data: cites, isLoading } = useQuery({ queryKey: ["cites", id], queryFn: () => mespectaApi.citesDetails(id) });
  const { data: qrCodeUrl } = useQuery({
    queryKey: ["cites-qr", id],
    queryFn: () => mespectaApi.citesQrCodeUrl(id),
    enabled: Boolean(id),
  });

  const rows = cites
    ? [
        { label: "Leather", value: cites.leatherType },
        { label: "Species", value: cites.species },
        { label: "Quantity", value: `${cites.quantity} units` },
      ]
    : [];

  return (
    <PrintShell
      backTo={`/cites/${id}`}
      title="CITES QR"
      subtitle={cites?.citesNumber ?? id}
      qrCodeUrl={qrCodeUrl}
      rows={rows}
      loading={isLoading}
      onPrintBlocked={() => showToast("QR is still loading. Try again in a moment.", "info")}
    />
  );
}

export function ProductionQrPrintPage() {
  const { id = "" } = useParams();
  const showToast = useToast((state) => state.show);
  const { data: production, isLoading } = useQuery({ queryKey: ["production", id], queryFn: () => mespectaApi.productionDetails(id) });
  const { data: qrCodeUrl } = useQuery({
    queryKey: ["production-qr", id],
    queryFn: () => mespectaApi.productionQrCodeUrl(id),
    enabled: Boolean(id),
  });

  const rows = production
    ? [
        { label: "Product", value: production.product.name },
        { label: "CITES", value: production.cites.citesNumber },
        { label: "Worker", value: production.craftsmanName },
      ]
    : [];

  return (
    <PrintShell
      backTo={`/productions/${id}`}
      title="Production QR"
      subtitle={production?.id ?? id}
      qrCodeUrl={qrCodeUrl}
      rows={rows}
      loading={isLoading}
      onPrintBlocked={() => showToast("QR is still loading. Try again in a moment.", "info")}
    />
  );
}

function PrintShell({
  backTo,
  title,
  subtitle,
  qrCodeUrl,
  rows,
  loading,
  onPrintBlocked,
}: {
  backTo: string;
  title: string;
  subtitle: string;
  qrCodeUrl?: string | null;
  rows: Array<{ label: string; value: string }>;
  loading: boolean;
  onPrintBlocked: () => void;
}) {
  const print = () => {
    if (!qrCodeUrl) {
      onPrintBlocked();
      return;
    }
    window.print();
  };

  return (
    <main className="min-h-[100svh] bg-white text-slate-950">
      <div className="no-print safe-top sticky top-0 z-20 border-b bg-white/95 px-5 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <Link to={backTo} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <ArrowLeft size={22} />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-black">{title}</h1>
            <p className="truncate text-sm font-bold text-slate-500">{subtitle}</p>
          </div>
          <Button type="button" size="icon" onClick={print} aria-label="Print QR">
            <Printer size={21} />
          </Button>
        </div>
      </div>

      <section className="no-print mx-auto max-w-md px-5 py-6">
        {loading ? (
          <Skeleton className="h-[440px]" />
        ) : (
          <div className="rounded-[28px] border bg-white p-5 shadow-sm">
            <div className="flex aspect-square items-center justify-center rounded-[24px] bg-slate-50">
              <QrPreview qrCodeUrl={qrCodeUrl} />
            </div>
            <div className="mt-5 space-y-2">
              {rows.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="font-bold text-slate-500">{row.label}</span>
                  <span className="text-right font-black text-slate-900">{row.value}</span>
                </div>
              ))}
            </div>
            <Button className="mt-5 w-full" size="lg" onClick={print}>
              <Printer size={20} /> Print QR Label
            </Button>
          </div>
        )}
      </section>

      <QrPrintLabel title={title} subtitle={subtitle} qrCodeUrl={qrCodeUrl} rows={rows} />
    </main>
  );
}
