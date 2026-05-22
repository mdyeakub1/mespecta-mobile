import { useMemo, useState } from "react";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { ClipboardList, Loader2 } from "lucide-react";
import { productionApi } from "@/api/endpoints";
import { ProductionCard } from "@/components/ProductionCard";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { queryClient } from "@/shared/queryClient";
import { cn } from "@/shared/cn";
import { useToastStore } from "@/stores/toastStore";
import type { Production, ProductionStatus } from "@/types";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

const filters: Array<{ label: string; value: "all" | ProductionStatus }> = [
  { label: "All", value: "all" },
  { label: "In Progress", value: "in_progress" },
  { label: "Paused", value: "paused" },
  { label: "Completed", value: "completed" },
];

export function ProductionsPage() {
  const isAdmin = useIsAdmin();
  const pushToast = useToastStore((state) => state.push);
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("all");
  const [pendingAction, setPendingAction] = useState<{ id: string | number; action: "pause" | "resume" | "complete" } | null>(null);
  const productionsQuery = useInfiniteQuery({
    queryKey: ["productions-list", isAdmin ? "all" : "my"],
    queryFn: async ({ pageParam }) => {
      if (isAdmin) return productionApi.listPage({ pageNumber: pageParam, pageSize: 10 });
      const items = await productionApi.my();
      return { items, pageNumber: 1, pageSize: items.length, totalCount: items.length };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const loaded = (lastPage.pageNumber ?? 1) * (lastPage.pageSize ?? lastPage.items.length);
      return loaded < (lastPage.totalCount ?? 0) ? (lastPage.pageNumber ?? 1) + 1 : undefined;
    },
    refetchInterval: 10_000,
  });
  const productions = useMemo(() => productionsQuery.data?.pages.flatMap((page) => page.items) ?? [], [productionsQuery.data]);

  const filtered = useMemo(() => {
    return filter === "all" ? productions : productions.filter((item) => item.status === filter);
  }, [filter, productions]);
  const sentinelRef = useInfiniteScroll({
    hasNextPage: Boolean(productionsQuery.hasNextPage),
    isFetchingNextPage: productionsQuery.isFetchingNextPage,
    fetchNextPage: () => void productionsQuery.fetchNextPage(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["productions-list"] });
  const updateProductionStatus = (production: Production, status: ProductionStatus) => {
    queryClient.setQueriesData({ queryKey: ["productions-list", isAdmin ? "all" : "my"] }, (current: any) => {
      const updateItem = (item: Production) =>
        item.id === production.id ? { ...item, status, completedAt: status === "completed" ? new Date().toISOString() : item.completedAt } : item;

      if (Array.isArray(current)) return current.map(updateItem);
      if (current?.pages) {
        return {
          ...current,
          pages: current.pages.map((page: any) => ({
            ...page,
            items: page.items.map(updateItem),
          })),
        };
      }
      return current;
    });
  };
  const pause = useMutation({
    mutationFn: async (production: Production) => {
      const reason = window.prompt("Pause reason");
      if (!reason?.trim()) throw new Error("Pause reason is required");
      setPendingAction({ id: production.id, action: "pause" });
      updateProductionStatus(production, "paused");
      return productionApi.pause(production.id, reason);
    },
    onSuccess: () => {
      pushToast({ kind: "success", title: "Production paused" });
      void invalidate();
    },
    onError: () => {
      pushToast({ kind: "error", title: "Pause cancelled", description: "A pause reason is required." });
      void invalidate();
    },
    onSettled: () => setPendingAction(null),
  });
  const resume = useMutation({
    mutationFn: (production: Production) => productionApi.resume(production.id),
    onMutate: (production) => {
      setPendingAction({ id: production.id, action: "resume" });
      updateProductionStatus(production, "in_progress");
    },
    onSuccess: () => {
      pushToast({ kind: "success", title: "Production resumed" });
      void invalidate();
    },
    onSettled: () => setPendingAction(null),
  });
  const complete = useMutation({
    mutationFn: (production: Production) => productionApi.complete(production.id),
    onMutate: (production) => {
      setPendingAction({ id: production.id, action: "complete" });
      updateProductionStatus(production, "completed");
    },
    onSuccess: () => {
      pushToast({ kind: "success", title: "Production completed" });
      void invalidate();
    },
    onSettled: () => setPendingAction(null),
  });

  return (
    <div>
      <PageHeader title="My productions" subtitle="Real-time status and timer tracking" />
      <div className="-mx-4 mb-4 overflow-x-auto px-4 scrollbar-none">
        <div className="flex gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={cn(
                "whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold text-muted transition",
                filter === item.value ? "bg-primary text-white shadow-soft" : "bg-white ring-1 ring-border",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {productionsQuery.isLoading
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-48" />)
          : filtered.map((production) => (
              <ProductionCard
                key={production.id}
                production={production}
                canManage={!isAdmin}
                pendingAction={pendingAction?.id === production.id ? pendingAction.action : undefined}
                onPause={pause.mutate}
                onResume={resume.mutate}
                onComplete={complete.mutate}
              />
            ))}
        {!productionsQuery.isLoading && !filtered.length ? (
          <EmptyState
            icon={ClipboardList}
            title="No productions"
            description={isAdmin ? "No production records are available yet." : "Start a new production to see live timers, CITES links, and completion actions here."}
            action={!isAdmin ? <Button onClick={() => (window.location.href = "/start-production")}>Start Production</Button> : undefined}
          />
        ) : null}
        <div ref={sentinelRef} />
        {productionsQuery.isFetchingNextPage ? (
          <div className="flex items-center justify-center gap-2 py-4 text-sm font-medium text-muted">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading more productions
          </div>
        ) : null}
      </div>
    </div>
  );
}
