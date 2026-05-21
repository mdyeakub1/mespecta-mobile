import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { MobileShell } from "@/components/MobileShell";
import { useAuthStore } from "@/store/authStore";
import { CitesDetailsPage } from "@/pages/CitesDetailsPage";
import { CitesPage } from "@/pages/CitesPage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { ProductionDetailsPage } from "@/pages/ProductionDetailsPage";
import { ProductionsPage } from "@/pages/ProductionsPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { CitesQrPrintPage, ProductionQrPrintPage } from "@/pages/QrPrintPage";
import { StartProductionPage } from "@/pages/StartProductionPage";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    if (accessToken === "mock-access-token" && import.meta.env.VITE_USE_MOCKS !== "true") {
      clearSession();
    }
  }, [accessToken, clearSession]);

  if (accessToken === "mock-access-token" && import.meta.env.VITE_USE_MOCKS !== "true") {
    return <Navigate to="/login" replace />;
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <MobileShell />
          </RequireAuth>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="/start" element={<StartProductionPage />} />
        <Route path="/productions" element={<ProductionsPage />} />
        <Route path="/productions/:id" element={<ProductionDetailsPage />} />
        <Route path="/cites" element={<CitesPage />} />
        <Route path="/cites/:id" element={<CitesDetailsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route
        path="/print/cites/:id"
        element={
          <RequireAuth>
            <CitesQrPrintPage />
          </RequireAuth>
        }
      />
      <Route
        path="/print/productions/:id"
        element={
          <RequireAuth>
            <ProductionQrPrintPage />
          </RequireAuth>
        }
      />
    </Routes>
  );
}
