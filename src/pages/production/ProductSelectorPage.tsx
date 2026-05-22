import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Filter, Loader2, Search, ShoppingBag } from "lucide-react";
import { lookupApi, productApi } from "@/api/endpoints";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useProductionDraftStore } from "@/stores/productionDraftStore";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { productLabel } from "@/shared/product";

const allOption = [{ value: "", label: "All" }];

export function ProductSelectorPage() {
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const setProduct = useProductionDraftStore((state) => state.setProduct);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [draftCategoryId, setDraftCategoryId] = useState("");
  const [draftGenderId, setDraftGenderId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [genderId, setGenderId] = useState("");

  const categories = useQuery({ queryKey: ["product-categories"], queryFn: lookupApi.productCategories });
  const genders = useQuery({ queryKey: ["product-genders"], queryFn: lookupApi.productGenders });

  const productsQuery = useInfiniteQuery({
    queryKey: ["products-list", search, categoryId, genderId],
    queryFn: ({ pageParam }) =>
      productApi.list({
        search,
        pageNumber: pageParam,
        pageSize: 10,
        categoryId: categoryId || undefined,
        genderId: genderId || undefined,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const loaded = (lastPage.pageNumber ?? 1) * (lastPage.pageSize ?? lastPage.items.length);
      return loaded < (lastPage.totalCount ?? 0) ? (lastPage.pageNumber ?? 1) + 1 : undefined;
    },
  });
  const products = productsQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const sentinelRef = useInfiniteScroll({
    hasNextPage: Boolean(productsQuery.hasNextPage),
    isFetchingNextPage: productsQuery.isFetchingNextPage,
    fetchNextPage: () => void productsQuery.fetchNextPage(),
  });

  if (isAdmin) return <Navigate to="/productions" replace />;

  return (
    <div>
      <PageHeader title="Select product" subtitle="Choose the item being produced" back />
      <div className="sticky top-0 z-20 -mx-4 bg-background/95 px-4 pb-3 backdrop-blur">
        <div className="flex gap-2">
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product code or description" icon={<Search className="h-5 w-5" />} />
          <Button type="button" variant="secondary" className="h-13 w-13 shrink-0 rounded-2xl p-0" onClick={() => setShowFilters((value) => !value)}>
            <Filter className="h-5 w-5" />
          </Button>
        </div>
        {showFilters ? (
          <Card className="mt-2 space-y-3 p-3">
            <div className="grid grid-cols-2 gap-2">
              <Select
                label="Category"
                options={[...allOption, ...(categories.data ?? []).map((item) => ({ value: item.id, label: item.name }))]}
                value={draftCategoryId}
                onChange={(event) => setDraftCategoryId(event.target.value)}
              />
              <Select
                label="Gender"
                options={[...allOption, ...(genders.data ?? []).map((item) => ({ value: item.id, label: item.name }))]}
                value={draftGenderId}
                onChange={(event) => setDraftGenderId(event.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setDraftCategoryId("");
                  setDraftGenderId("");
                  setCategoryId("");
                  setGenderId("");
                }}
              >
                Clear
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setCategoryId(draftCategoryId);
                  setGenderId(draftGenderId);
                  setShowFilters(false);
                }}
              >
                Apply
              </Button>
            </div>
          </Card>
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        {productsQuery.isLoading
          ? Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-24" />)
          : products.map((product) => (
              <button
                key={product.id}
                type="button"
                className="w-full text-left"
                onClick={() => {
                  setProduct(product);
                  navigate("/start-production");
                }}
              >
                <Card className="flex gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-primary-soft">
                    {product.imageUrl ? <img src={product.imageUrl} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-primary"><ShoppingBag className="h-7 w-7" /></div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold">{productLabel(product)}</p>
                      <span className="rounded-full bg-muted-soft px-2 py-1 text-xs font-bold text-muted">{product.gender ?? "Any"}</span>
                    </div>
                    {product.description ? <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{product.description}</p> : null}
                    <p className="mt-1 truncate text-xs text-muted">{[product.category, product.gender].filter(Boolean).join(" / ")}</p>
                  </div>
                </Card>
              </button>
            ))}
        {!productsQuery.isLoading && !products.length ? (
          <EmptyState icon={ShoppingBag} title="No products found" description="Try a different search term or clear the filter." />
        ) : null}
        <div ref={sentinelRef} />
        {productsQuery.isFetchingNextPage ? (
          <div className="flex items-center justify-center gap-2 py-4 text-sm font-medium text-muted">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading more products
          </div>
        ) : null}
      </div>
    </div>
  );
}
