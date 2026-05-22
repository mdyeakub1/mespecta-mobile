import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Factory, Home, IdCard, UserRound } from "lucide-react";
import { cn } from "@/shared/cn";

const tabs = [
  { to: "/", label: "Home", icon: Home },
  { to: "/productions", label: "Production", icon: Factory },
  { to: "/cites", label: "CITES", icon: IdCard },
  { to: "/profile", label: "Profile", icon: UserRound },
];

export function AppShell() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const hideTabs = [
    "/start-production",
    "/start-production/scan",
    "/start-production/products",
    "/profile/change-password",
    "/productions/",
    "/cites/",
  ].some((path) => (path.endsWith("/") ? location.pathname.startsWith(path) : location.pathname === path));

  return (
    <div className="mx-auto min-h-dvh max-w-[430px] bg-background text-foreground">
      <main className={cn("min-h-dvh px-4", isHome ? "pt-0" : "pt-[calc(env(safe-area-inset-top)+16px)]", hideTabs ? "pb-6" : "safe-bottom")}>
        <Outlet />
      </main>
      {!hideTabs ? (
        <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] border-t border-border/80 bg-white/95 px-3 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-2 shadow-[0_-10px_35px_rgba(16,24,40,0.08)] backdrop-blur">
          <div className="grid grid-cols-4 gap-1">
            {tabs.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold text-muted transition",
                    isActive && "bg-primary-soft text-primary",
                  )
                }
              >
                <Icon className="h-5 w-5" />
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
