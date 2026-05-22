import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Barcode, Boxes, ClipboardList, Factory, IdCard, Play, Timer } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { citesApi, productionApi, userApi } from "@/api/endpoints";
import { useLiveProductionTimer } from "@/hooks/useLiveProductionTimer";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { productionProductLabel } from "@/shared/product";
import type { Production } from "@/types";

const craftsmanActions = [
  { label: "Start Production", icon: Play, to: "/start-production", tone: "bg-primary text-white" },
  { label: "My Productions", icon: ClipboardList, to: "/productions", tone: "bg-white text-primary" },
];

const adminActions = [
  { label: "View All Productions", icon: ClipboardList, to: "/productions", tone: "bg-primary text-white" },
  { label: "View All CITES", icon: IdCard, to: "/cites", tone: "bg-white text-primary" },
];

export function HomePage() {
  const isAdmin = useIsAdmin();
  const { data, isLoading } = useQuery({
    queryKey: ["home-productions", isAdmin ? "all" : "my"],
    queryFn: () => (isAdmin ? productionApi.list({ pageNumber: 1, pageSize: 20 }) : productionApi.my()),
  });
  const citesQuery = useQuery({
    queryKey: ["home-cites-summary"],
    queryFn: () => citesApi.list({ pageNumber: 1, pageSize: 1 }),
    enabled: isAdmin,
  });
  const userQuery = useQuery({ queryKey: ["me"], queryFn: userApi.me });
  const productions = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object" && "pages" in data) {
      return (data as { pages: Array<{ items: Production[] }> }).pages.flatMap((page) => page.items);
    }
    return [];
  }, [data]);

  const stats = useMemo(() => {
    const today = new Date().toDateString();
    return [
      { label: "Active Productions", value: productions.filter((item) => item.status === "active").length, icon: Factory },
      { label: "In Progress", value: productions.filter((item) => item.status === "in_progress").length, icon: Timer },
      { label: "Paused Productions", value: productions.filter((item) => item.status === "paused").length, icon: Boxes },
      {
        label: "Completed Today",
        value: productions.filter((item) => item.status === "completed" && item.completedAt && new Date(item.completedAt).toDateString() === today).length,
        icon: Barcode,
      },
    ];
  }, [productions]);

  const activeProductions = useMemo(
    () => productions.filter((item) => item.status === "active" || item.status === "in_progress").slice(0, 3),
    [productions],
  );
  const actions = isAdmin ? adminActions : craftsmanActions;
  const adminStats = [
    { label: "Total Productions", value: productions.length, icon: Factory },
    { label: "Total CITES", value: citesQuery.data?.totalCount ?? citesQuery.data?.items.length ?? 0, icon: IdCard },
    { label: "Completed", value: productions.filter((item) => item.status === "completed").length, icon: Barcode },
    { label: "Paused", value: productions.filter((item) => item.status === "paused").length, icon: Boxes },
  ];

  return (
    <div>
      <header className="-mx-4 mb-4 bg-primary px-4 pb-5 pt-[calc(env(safe-area-inset-top)+12px)] text-white">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-white/75">Ciao,</p>
            <h1 className="mt-0.5 truncate text-2xl font-semibold tracking-normal">{userQuery.data?.fullName ?? "Craftsman"}</h1>
            <p className="mt-1 truncate text-xs font-medium text-white/75">Mespecta production floor</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-3 py-2 text-right">
            <p className="text-[11px] font-medium text-white/70">Status</p>
            <p className="text-xs font-semibold text-white">Online</p>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-2">
        {(isLoading || (isAdmin && citesQuery.isLoading))
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-20" />)
          : (isAdmin ? adminStats : stats).map(({ label, value, icon: Icon }) => (
              <Card key={label} className="min-h-20 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-2xl font-semibold">{value}</p>
                    <p className="mt-1 text-[11px] font-semibold leading-4 text-muted">{label}</p>
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              </Card>
            ))}
      </section>

      {!isAdmin ? (
        <section className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-base font-semibold">Active production</h2>
            <Link to="/productions" className="text-xs font-bold text-primary">
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {isLoading ? (
              <Skeleton className="h-16" />
            ) : activeProductions.length ? (
              activeProductions.map((production) => <ActiveProductionMini key={production.id} production={production} />)
            ) : (
              <Card className="overflow-hidden p-0">
                <div className="flex items-center gap-3 p-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-success/10 text-success">
                    <Timer className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">No active production</p>
                    <p className="mt-1 text-xs text-muted">Start a new production when you are ready.</p>
                  </div>
                </div>
                <Link to="/start-production" className="block border-t border-border/70 bg-primary-soft px-3 py-2 text-center text-sm font-semibold text-primary">
                  Start Production
                </Link>
              </Card>
            )}
          </div>
        </section>
      ) : null}

      <section className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-semibold">Quick actions</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {actions.map(({ label, icon: Icon, to, tone }) => (
            <Link key={label} to={to}>
              <Card className="min-h-24 p-3 active:scale-[0.99]">
                <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl shadow-soft ${tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold leading-4">{label}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function ActiveProductionMini({ production }: { production: Production }) {
  const timer = useLiveProductionTimer(production);

  return (
    <Link to={`/productions/${production.id}`}>
      <Card className="flex items-center justify-between gap-3 p-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{productionProductLabel(production)}</p>
          <p className="mt-1 truncate text-xs text-muted">{production.citesNumber}</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-sm font-semibold text-success">{timer.display}</p>
          <p className="text-[11px] font-semibold uppercase text-success">Running</p>
        </div>
      </Card>
    </Link>
  );
}
