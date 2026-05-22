import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { IdCard, Loader2, Search } from "lucide-react";
import { citesApi } from "@/api/endpoints";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/shared/time";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

export function CitesPage() {
  const [search, setSearch] = useState("");
  const citesQuery = useInfiniteQuery({
    queryKey: ["cites-list", search],
    queryFn: ({ pageParam }) => citesApi.list({ search, pageNumber: pageParam, pageSize: 10 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const loaded = (lastPage.pageNumber ?? 1) * (lastPage.pageSize ?? lastPage.items.length);
      return loaded < (lastPage.totalCount ?? 0) ? (lastPage.pageNumber ?? 1) + 1 : undefined;
    },
  });
  const items = useMemo(() => citesQuery.data?.pages.flatMap((page) => page.items) ?? [], [citesQuery.data]);
  const sentinelRef = useInfiniteScroll({
    hasNextPage: Boolean(citesQuery.hasNextPage),
    isFetchingNextPage: citesQuery.isFetchingNextPage,
    fetchNextPage: () => void citesQuery.fetchNextPage(),
  });

  return (
    <div>
      <PageHeader title="CITES" subtitle="Leather inbound search and QR history" />
      <div className="sticky top-0 z-20 -mx-4 bg-background/95 px-4 pb-2 backdrop-blur">
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search CITES number" icon={<Search className="h-5 w-5" />} />
      </div>

      <div className="space-y-2">
        {citesQuery.isLoading
          ? Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-24" />)
          : items.map((item) => (
              <Link key={item.id} to={`/cites/${item.id}`}>
                <Card className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase text-muted">Serial #{item.serialNumber ?? item.id}</p>
                      <h2 className="mt-0.5 truncate text-base font-semibold">{item.citesNumber}</h2>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">{item.leatherType}</span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-sm">
                    <InfoLine label="Scientific" value={item.scientificName ?? "Not specified"} />
                    <InfoLine label="Common" value={item.commonName ?? "Not specified"} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-muted-soft px-2.5 py-1 font-medium text-muted">{item.quantity}</span>
                    <span className="rounded-full bg-muted-soft px-2.5 py-1 font-medium text-muted">{item.color ?? "Color N/A"}</span>
                    <span className="rounded-full bg-muted-soft px-2.5 py-1 font-medium text-muted">{formatDateTime(item.date)}</span>
                  </div>
                </Card>
              </Link>
            ))}
        {!citesQuery.isLoading && !items.length ? (
          <EmptyState icon={IdCard} title="No CITES records" description="Search by CITES number or scan a QR code to locate an inbound leather record." />
        ) : null}
        <div ref={sentinelRef} />
        {citesQuery.isFetchingNextPage ? (
          <div className="flex items-center justify-center gap-2 py-4 text-sm font-medium text-muted">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading more CITES
          </div>
        ) : null}
      </div>
    </div>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="w-20 shrink-0 text-muted">{label}</span>
      <span className="min-w-0 truncate font-medium">{value}</span>
    </div>
  );
}
