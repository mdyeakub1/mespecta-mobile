import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, PackageCheck, PauseCircle, QrCode, Search, Timer } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { mespectaApi } from "@/api/mespectaApi";

const quickActions = [
  { label: "Start Production", to: "/start", icon: QrCode },
  { label: "My Productions", to: "/productions", icon: ClipboardList },
  { label: "Scan QR", to: "/start", icon: Timer },
  { label: "Search CITES", to: "/cites", icon: Search },
];

export function HomePage() {
  const { data, isLoading } = useQuery({ queryKey: ["productions"], queryFn: mespectaApi.productions, refetchInterval: 5000 });
  const productions = data ?? [];
  const active = productions.filter((item) => item.status === "active" || item.status === "in_progress").length;
  const paused = productions.filter((item) => item.status === "paused").length;
  const completed = productions.filter((item) => item.status === "completed").length;

  return (
    <>
      <AppHeader title="Mespecta" subtitle="Factory production dashboard" />
      <div className="space-y-6 px-5">
        <section className="rounded-[28px] bg-primary p-5 text-white shadow-native">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-blue-100">Today</p>
              <h2 className="mt-2 text-2xl font-black tracking-normal">Leather goods production</h2>
            </div>
            <PackageCheck size={32} />
          </div>
          <Link to="/start" className="mt-6 flex h-14 items-center justify-between rounded-2xl bg-white px-4 text-base font-bold text-primary">
            Start Production <ArrowRight size={22} />
          </Link>
        </section>

        <section className="grid grid-cols-2 gap-3">
          {isLoading
            ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28" />)
            : [
                ["Active Productions", productions.length, "text-blue-700"],
                ["In Progress", active, "text-emerald-700"],
                ["Paused Productions", paused, "text-orange-700"],
                ["Completed Today", completed, "text-slate-700"],
              ].map(([label, value, color]) => (
                <Card key={label} className="p-4">
                  <p className="text-sm font-bold text-slate-500">{label}</p>
                  <p className={`mt-4 text-3xl font-black ${color}`}>{value}</p>
                </Card>
              ))}
        </section>

        <section>
          <h2 className="mb-3 text-lg font-black tracking-normal">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Link key={action.label} to={action.to} className="rounded-2xl border bg-white p-4 shadow-sm active:bg-blue-50">
                <action.icon className="text-primary" size={24} />
                <p className="mt-4 text-sm font-bold text-slate-900">{action.label}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
