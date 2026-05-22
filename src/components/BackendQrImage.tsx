import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2, QrCode } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { loadQrImage } from "@/shared/qrImage";

type BackendQrImageProps = {
  endpoint: string;
  alt: string;
  showPrintButton?: boolean;
};

export function BackendQrImage({ endpoint, alt, showPrintButton = false }: BackendQrImageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [imageUrl, setImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    async function loadQr() {
      setIsLoading(true);
      setHasError(false);
      try {
        const result = await loadQrImage(endpoint);
        objectUrl = result.objectUrl;
        if (active) setImageUrl(result.url);
      } catch {
        if (active) setHasError(true);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadQr();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [endpoint]);

  function printQr() {
    if (!imageUrl) return;
    const returnTo = `${location.pathname}${location.search}`;
    const params = new URLSearchParams({ endpoint, alt, returnTo });
    navigate(`/qr-print?${params.toString()}`);
  }

  return (
    <div>
      <div className="grid min-h-[222px] place-items-center rounded-3xl bg-white p-5 ring-1 ring-border">
        {isLoading ? (
          <div className="flex flex-col items-center gap-3 text-muted">
            <Loader2 className="h-7 w-7 animate-spin" />
            <span className="text-sm font-semibold">Loading backend QR</span>
          </div>
        ) : hasError || !imageUrl ? (
          <Card className="flex flex-col items-center border-none bg-muted-soft text-center shadow-none ring-0">
            <QrCode className="mb-2 h-9 w-9 text-primary" />
            <p className="text-sm font-bold">QR unavailable</p>
            <p className="mt-1 text-xs text-muted">The backend QR endpoint did not return an image.</p>
          </Card>
        ) : (
          <img src={imageUrl} alt={alt} className="h-48 w-48 object-contain" />
        )}
      </div>
      {showPrintButton ? (
        <button
          type="button"
          onClick={printQr}
          disabled={!imageUrl}
          className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-primary px-5 text-sm font-semibold text-white shadow-lift disabled:opacity-50"
        >
          Print QR
        </button>
      ) : null}
    </div>
  );
}
