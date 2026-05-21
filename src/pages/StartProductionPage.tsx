import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Camera, Check, Package, QrCode, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { useToast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { mespectaApi } from "@/api/mespectaApi";
import type { CitesInbound, Product, ProductionStartPayload } from "@/types/domain";

export function StartProductionPage() {
  const navigate = useNavigate();
  const showToast = useToast((state) => state.show);
  const [step, setStep] = useState(1);
  const [citesNumber, setCitesNumber] = useState("CITES-IT-2026-8842");
  const [cites, setCites] = useState<CitesInbound | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [productionType, setProductionType] = useState<"sold" | "stock">("sold");
  const [form, setForm] = useState({
    orderId: "",
    customerName: "",
    description: "",
    outboundReasonId: "",
    destinationId: "",
    outgoingDocumentTypeId: "",
    quantityUsed: "1",
    unitOfMeasureId: "",
    notes: "",
  });

  const productsQuery = useQuery({ queryKey: ["products"], queryFn: mespectaApi.products, enabled: step >= 2 });
  const reasonsQuery = useQuery({ queryKey: ["outbound-reasons"], queryFn: mespectaApi.outboundReasons, enabled: step >= 3 });
  const destinationsQuery = useQuery({ queryKey: ["destinations"], queryFn: mespectaApi.destinations, enabled: step >= 3 });
  const documentTypesQuery = useQuery({ queryKey: ["document-types"], queryFn: mespectaApi.documentTypes, enabled: step >= 3 });
  const unitsQuery = useQuery({ queryKey: ["unit-of-measures"], queryFn: mespectaApi.unitsOfMeasure, enabled: step >= 3 });

  const scanMutation = useMutation({
    mutationFn: mespectaApi.citesByNumber,
    onSuccess: (result) => {
      if (!result) {
        showToast("CITES number not found", "error");
        return;
      }
      setCites(result);
      setStep(2);
      showToast("CITES leather lot found", "success");
    },
  });

  const startMutation = useMutation({
    mutationFn: (payload: ProductionStartPayload) => mespectaApi.startProduction(payload),
    onSuccess: (production) => {
      showToast("Production timer started", "success");
      navigate(`/productions/${production.id}`);
    },
    onError: () => showToast("Could not start production", "error"),
  });

  const filteredProducts = useMemo(() => {
    return (productsQuery.data ?? []).filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(productSearch.toLowerCase()));
  }, [productSearch, productsQuery.data]);

  const updateForm = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!cites || !product) return;
    startMutation.mutate({
      citesInboundId: cites.id,
      productId: product.id,
      productionType,
      ...form,
      outboundReasonId: form.outboundReasonId || reasonsQuery.data?.[0]?.id || "",
      destinationId: form.destinationId || destinationsQuery.data?.[0]?.id || "",
      outgoingDocumentTypeId: form.outgoingDocumentTypeId || documentTypesQuery.data?.[0]?.id || "",
      unitOfMeasureId: form.unitOfMeasureId || unitsQuery.data?.[0]?.id || "",
    });
  };

  return (
    <>
      <AppHeader title="Start Production" subtitle={`Step ${step} of 4`} back />
      <form onSubmit={submit} className="space-y-5 px-5 pb-8">
        {step === 1 ? (
          <section className="space-y-4">
            <Card className="overflow-hidden p-4">
              <div className="relative flex aspect-square items-center justify-center rounded-[24px] bg-slate-950 text-white">
                <div className="absolute inset-10 rounded-[28px] border-2 border-blue-300" />
                <QrCode size={92} className="text-blue-200" />
                <div className="absolute bottom-5 flex items-center gap-2 rounded-full bg-white/12 px-4 py-2 text-sm font-bold backdrop-blur">
                  <Camera size={16} /> Camera scanner ready
                </div>
              </div>
            </Card>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-600">CITES number</span>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input className="pl-12" value={citesNumber} onChange={(event) => setCitesNumber(event.target.value)} />
              </div>
            </label>
            <Button type="button" size="lg" className="w-full" disabled={scanMutation.isPending} onClick={() => scanMutation.mutate(citesNumber)}>
              {scanMutation.isPending ? "Searching leather lot..." : "Scan QR / Find CITES"}
            </Button>
          </section>
        ) : null}

        {step >= 2 && cites ? (
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-primary">
                  <QrCode size={23} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase text-slate-500">Leather details</p>
                  <h2 className="mt-1 text-lg font-black text-slate-950">{cites.citesNumber}</h2>
                  <p className="mt-2 text-sm font-medium leading-5 text-slate-600">{cites.leatherType} · {cites.species}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <Info label="Quantity" value={`${cites.quantity} units`} />
                <Info label="Source" value={cites.source} />
                <Info label="Import" value={cites.importDetails} wide />
              </div>
            </Card>
          </motion.section>
        ) : null}

        {step === 2 ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black">Select Product</h2>
              <Button type="button" variant="ghost" onClick={() => product && setStep(3)} disabled={!product}>Next</Button>
            </div>
            <Input placeholder="Search bags, belts, wallets..." value={productSearch} onChange={(event) => setProductSearch(event.target.value)} />
            {productsQuery.isLoading ? <Skeleton className="h-28" /> : filteredProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setProduct(item)}
                className="flex w-full items-center gap-3 rounded-2xl border bg-white p-3 text-left shadow-sm active:bg-blue-50"
              >
                <img src={item.imageUrl} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-black text-slate-950">{item.name}</p>
                  <p className="text-sm font-semibold text-slate-500">{item.category}</p>
                </div>
                {product?.id === item.id ? <Check className="text-primary" /> : null}
              </button>
            ))}
          </section>
        ) : null}

        {step >= 3 ? (
          <section className="space-y-4">
            <h2 className="text-lg font-black">Production Destination</h2>
            <div className="grid grid-cols-2 gap-3">
              {(["sold", "stock"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setProductionType(type)}
                  className={`rounded-2xl border p-5 text-left shadow-sm ${productionType === type ? "border-primary bg-blue-50 text-primary" : "bg-white text-slate-800"}`}
                >
                  <Package size={25} />
                  <p className="mt-4 text-lg font-black uppercase">{type}</p>
                </button>
              ))}
            </div>

            {productionType === "sold" ? (
              <div className="space-y-3">
                <Input placeholder="Order ID" value={form.orderId} onChange={(event) => updateForm("orderId", event.target.value)} />
                <Input placeholder="Customer name" value={form.customerName} onChange={(event) => updateForm("customerName", event.target.value)} />
                <Input placeholder="Description" value={form.description} onChange={(event) => updateForm("description", event.target.value)} />
              </div>
            ) : null}

            <Select value={form.outboundReasonId} onChange={(event) => updateForm("outboundReasonId", event.target.value)}>
              <option value="">Outbound reason</option>
              {(reasonsQuery.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </Select>
            <Select value={form.destinationId} onChange={(event) => updateForm("destinationId", event.target.value)}>
              <option value="">Destination / Location</option>
              {(destinationsQuery.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </Select>
            <Select value={form.outgoingDocumentTypeId} onChange={(event) => updateForm("outgoingDocumentTypeId", event.target.value)}>
              <option value="">Outbound document type</option>
              {(documentTypesQuery.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Quantity used" value={form.quantityUsed} onChange={(event) => updateForm("quantityUsed", event.target.value)} />
              <Select value={form.unitOfMeasureId} onChange={(event) => updateForm("unitOfMeasureId", event.target.value)}>
                <option value="">Unit</option>
                {(unitsQuery.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </Select>
            </div>
            <Input placeholder="Optional notes" value={form.notes} onChange={(event) => updateForm("notes", event.target.value)} />
          </section>
        ) : null}

        {step >= 3 ? (
          <div className="safe-bottom sticky bottom-20 -mx-5 bg-background/90 px-5 pb-3 pt-2 backdrop-blur-xl">
            <Button size="lg" className="w-full" disabled={startMutation.isPending || !cites || !product}>
              {startMutation.isPending ? "Starting timer..." : "Start Production"}
            </Button>
          </div>
        ) : null}
      </form>
    </>
  );
}

function Info({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}
