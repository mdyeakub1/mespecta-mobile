import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CalendarDays, QrCode, Search, SlidersHorizontal } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/utils";
import { mespectaApi } from "@/api/mespectaApi";

export function CitesPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({ queryKey: ["cites"], queryFn: mespectaApi.cites });

  const cites = useMemo(() => {
    return (data ?? []).filter((item) => `${item.citesNumber} ${item.leatherType}`.toLowerCase().includes(search.toLowerCase()));
  }, [data, search]);

  return (
    <>
      <AppHeader title="CITES" subtitle="Leather traceability" />
      <div className="space-y-4 px-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <Input className="pl-12" placeholder="Search CITES number" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <Button variant="secondary" size="icon" aria-label="Filters">
            <SlidersHorizontal size={20} />
          </Button>
          <Button variant="primary" size="icon" aria-label="Scan QR">
            <QrCode size={20} />
          </Button>
        </div>

        {isLoading ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32" />) : null}
        {!isLoading && cites.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-lg font-black">No leather lots found</p>
            <p className="mt-2 text-sm font-semibold text-slate-500">Try another CITES number or scan a QR label.</p>
          </Card>
        ) : null}
        {cites.map((item) => (
          <Link key={item.id} to={`/cites/${item.id}`} className="block">
            <Card className="p-4 active:bg-blue-50">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-lg font-black text-slate-950">{item.citesNumber}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-600">{item.leatherType}</p>
                  <p className="mt-1 text-xs font-bold uppercase text-slate-400">{item.species}</p>
                </div>
                <div className="rounded-2xl bg-blue-50 p-3 text-primary">
                  <QrCode size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2 text-sm font-bold text-slate-600">
                <span>{item.quantity} units</span>
                <span className="flex items-center gap-1"><CalendarDays size={15} /> {formatDateTime(item.date)}</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
