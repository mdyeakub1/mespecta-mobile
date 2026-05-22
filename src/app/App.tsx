import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ToastViewport } from "@/components/ToastViewport";
import { CitesDetailsPage } from "@/pages/cites/CitesDetailsPage";
import { CitesPage } from "@/pages/cites/CitesPage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { ProductSelectorPage } from "@/pages/production/ProductSelectorPage";
import { ProductionDetailsPage } from "@/pages/production/ProductionDetailsPage";
import { ProductionsPage } from "@/pages/production/ProductionsPage";
import { StartProductionPage } from "@/pages/production/StartProductionPage";
import { ScanQrPage } from "@/pages/production/ScanQrPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { ChangePasswordPage } from "@/pages/ChangePasswordPage";
import { QrPrintPage } from "@/pages/QrPrintPage";

export function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/qr-print" element={<QrPrintPage />} />
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="/start-production" element={<StartProductionPage />} />
            <Route path="/start-production/scan" element={<ScanQrPage />} />
            <Route path="/start-production/products" element={<ProductSelectorPage />} />
            <Route path="/productions" element={<ProductionsPage />} />
            <Route path="/productions/:id" element={<ProductionDetailsPage />} />
            <Route path="/cites" element={<CitesPage />} />
            <Route path="/cites/:id" element={<CitesDetailsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastViewport />
    </>
  );
}
