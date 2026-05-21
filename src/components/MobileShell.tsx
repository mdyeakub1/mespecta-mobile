import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardList, Home, QrCode, ShieldCheck, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { ToastHost } from "@/components/Toast";

const tabs = [
  { to: "/", label: "Home", icon: Home },
  { to: "/productions", label: "Production", icon: ClipboardList },
  { to: "/cites", label: "CITES", icon: ShieldCheck },
  { to: "/profile", label: "Profile", icon: UserRound },
];

export function MobileShell() {
  const location = useLocation();

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-md flex-col bg-background">
      <main className="flex-1 overflow-x-hidden pb-24 pt-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t bg-white/94 px-4 pb-2 pt-2 backdrop-blur-xl">
        <div className="grid grid-cols-4 gap-1">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition",
                  isActive ? "bg-blue-50 text-primary" : "text-slate-500 active:bg-slate-100",
                )
              }
            >
              <tab.icon size={21} />
              {tab.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <ToastHost />
      <NavLink
        to="/start"
        aria-label="Scan QR"
        className="fixed bottom-[86px] right-[calc(50%-12rem)] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-native"
      >
        <QrCode size={24} />
      </NavLink>
    </div>
  );
}
