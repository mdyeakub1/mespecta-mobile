import { useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import { Camera, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

type QrScannerProps = {
  onResult: (text: string) => void;
};

export function QrScanner({ onResult }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [manual, setManual] = useState("");
  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    const reader = new BrowserQRCodeReader();
    let stop = false;
    let scannerControls: { stop: () => void } | undefined;

    async function scan() {
      try {
        const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
          if (result && !stop) {
            stop = true;
            scannerControls?.stop();
            onResult(result.getText());
          }
        });
        scannerControls = controls;
      } catch {
        setCameraError("Camera access is unavailable. Enter or paste the QR text below.");
      }
    }

    if (videoRef.current) void scan();
    return () => {
      stop = true;
      scannerControls?.stop();
    };
  }, [onResult]);

  return (
    <Card className="overflow-hidden p-0">
      <div className="relative aspect-square bg-slate-950">
        <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
        <div className="pointer-events-none absolute inset-8 rounded-[28px] border-2 border-white/80 shadow-[0_0_0_999px_rgba(2,6,23,0.42)]" />
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-primary">
          <Camera className="h-4 w-4" />
          QR scanner
        </div>
      </div>
      <div className="space-y-3 p-4">
        {cameraError ? <p className="rounded-2xl bg-warning/10 p-3 text-sm font-medium text-warning">{cameraError}</p> : null}
        <Input value={manual} onChange={(event) => setManual(event.target.value)} placeholder="Paste QR content or CITES number" icon={<Keyboard className="h-5 w-5" />} />
        <Button type="button" variant="secondary" className="w-full" disabled={!manual.trim()} onClick={() => onResult(manual.trim())}>
          Use QR Text
        </Button>
      </div>
    </Card>
  );
}
