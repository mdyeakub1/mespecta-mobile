import { useCallback } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { QrScanner } from "@/components/QrScanner";
import { useProductionDraftStore } from "@/stores/productionDraftStore";
import { useIsAdmin } from "@/hooks/useIsAdmin";

export function ScanQrPage() {
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const setQrText = useProductionDraftStore((state) => state.setQrText);
  const setCites = useProductionDraftStore((state) => state.setCites);

  const onResult = useCallback(
    (text: string) => {
      setCites(undefined);
      setQrText(text);
      navigate("/start-production");
    },
    [navigate, setCites, setQrText],
  );

  if (isAdmin) return <Navigate to="/productions" replace />;

  return (
    <div>
      <PageHeader title="Scan QR code" subtitle="Scan backend CITES QR or paste the QR text" back />
      <QrScanner onResult={onResult} />
    </div>
  );
}
