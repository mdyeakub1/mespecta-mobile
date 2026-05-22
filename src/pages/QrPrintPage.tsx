import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, Printer, QrCode } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { loadQrImage } from "@/shared/qrImage";

export function QrPrintPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const endpoint = searchParams.get("endpoint") ?? "";
  const alt = searchParams.get("alt") ?? "QR code";
  const returnTo = searchParams.get("returnTo") || "/";
  const [imageUrl, setImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const printStartedAtRef = useRef(0);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    async function load() {
      if (!endpoint) {
        setHasError(true);
        setIsLoading(false);
        return;
      }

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

    void load();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [endpoint]);

  useEffect(() => {
    function returnAfterPrint() {
      if (Date.now() - printStartedAtRef.current < 700) return;
      navigate(returnTo, { replace: true });
    }

    window.addEventListener("afterprint", returnAfterPrint);
    return () => {
      window.removeEventListener("afterprint", returnAfterPrint);
    };
  }, [navigate, returnTo]);

  function printQr() {
    if (!imageUrl || !window.print) return;
    printStartedAtRef.current = Date.now();
    window.print();
  }

  return (
    <main className="qr-print-root min-h-dvh bg-white text-foreground">
      <style>
        {`
          @media print {
            @page {
              margin: 0;
              size: auto;
            }

            html,
            body,
            #root {
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
              min-height: 0 !important;
              height: 0 !important;
              overflow: hidden !important;
              background: #fff !important;
            }

            .qr-print-root {
              display: block !important;
              min-height: 0 !important;
              height: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: visible !important;
              background: #fff !important;
            }

            .qr-print-controls {
              display: none !important;
            }

            .qr-print-page {
              display: block !important;
              width: 0 !important;
              height: 0 !important;
              min-height: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: visible !important;
              background: #fff !important;
              page-break-after: avoid !important;
              break-after: avoid !important;
            }

            .qr-print-stage {
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              position: fixed !important;
              inset: 0 !important;
              width: 100vw !important;
              height: 100vh !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
              background: #fff !important;
              page-break-before: avoid !important;
              page-break-after: avoid !important;
              break-before: avoid !important;
              break-after: avoid !important;
            }

            .qr-print-stage img {
              display: block !important;
              width: 48mm !important;
              height: 48mm !important;
              object-fit: contain !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
          }
        `}
      </style>

      <div className="qr-print-page">
        <div className="qr-print-controls px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Button type="button" variant="secondary" size="sm" className="h-10 w-10 rounded-full p-0" onClick={() => navigate(returnTo, { replace: true })}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0 text-center">
              <h1 className="truncate text-base font-semibold">Print QR</h1>
              <p className="truncate text-xs text-muted">{alt}</p>
            </div>
            <Button type="button" size="sm" className="h-10 w-10 rounded-full p-0" disabled={!imageUrl} onClick={printQr}>
              <Printer className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="qr-print-stage px-4">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 text-muted">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="text-sm font-semibold">Preparing QR</span>
            </div>
          ) : hasError || !imageUrl ? (
            <div className="flex flex-col items-center rounded-3xl bg-muted-soft p-6 text-center text-muted">
              <QrCode className="mb-3 h-10 w-10 text-primary" />
              <p className="text-sm font-semibold text-foreground">QR unavailable</p>
              <p className="mt-1 text-xs">Could not load the backend QR image.</p>
            </div>
          ) : (
            <img src={imageUrl} alt={alt} className="h-72 w-72 object-contain" />
          )}
        </div>
      </div>
    </main>
  );
}
