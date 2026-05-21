import { QrCode } from "lucide-react";

interface QrPrintLabelProps {
  title: string;
  subtitle: string;
  qrCodeUrl?: string | null;
  rows: Array<{ label: string; value: string }>;
}

export function QrPreview({ qrCodeUrl }: { qrCodeUrl?: string | null }) {
  return qrCodeUrl ? (
    <img src={qrCodeUrl} alt="QR code" className="h-full w-full object-contain p-5" />
  ) : (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-primary">
      <QrCode size={118} />
      <span className="text-sm font-bold text-slate-500">QR loading</span>
    </div>
  );
}

export function QrPrintLabel({ title, subtitle, qrCodeUrl, rows }: QrPrintLabelProps) {
  return (
    <div className="print-document print-only qr-print-page">
      <section className="qr-print-label">
        <p className="qr-print-title">{title}</p>
        <p className="qr-print-subtitle">{subtitle}</p>
        {qrCodeUrl ? <img src={qrCodeUrl} alt="QR code" className="qr-print-image" /> : <QrCode className="qr-print-image" />}
        <div className="qr-print-meta">
          {rows.map((row) => (
            <div className="qr-print-row" key={row.label}>
              <span>{row.label}</span>
              <span>{row.value}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
