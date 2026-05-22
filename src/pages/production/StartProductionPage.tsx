import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, ChevronRight, FileText, PackageCheck, ScanLine, ShoppingBag, Warehouse, X } from "lucide-react";
import { citesApi, lookupApi, productionApi } from "@/api/endpoints";
import { BackendQrImage } from "@/components/BackendQrImage";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useProductionDraftStore } from "@/stores/productionDraftStore";
import { useToastStore } from "@/stores/toastStore";
import type { Lookup, Production } from "@/types";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { productLabel } from "@/shared/product";

function extractCitesNumber(text: string) {
  const normalized = text.replace(/\r/g, "\n").trim();
  const citesField = normalized.match(/CITES\s*(?:No\.?|Number)?\s*[:#-]?\s*([\s\S]*?)(?=\n\s*(?:Leather\s*Type|Color|Quantity|ID\s*No|Species|Source)\s*:|$)/i);
  const citesValue = citesField?.[1]
    ?.split("\n")
    .map((line) => line.trim())
    .filter(Boolean)[0]
    ?.replace(/^[:#-]\s*/, "")
    .trim();
  if (citesValue) return citesValue;

  const lines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const labelIndex = lines.findIndex((line) => /^CITES\s*(?:No\.?|Number)?$/i.test(line));
  if (labelIndex >= 0 && lines[labelIndex + 1]) return lines[labelIndex + 1].trim();

  const standalone = normalized.match(/[A-Z]{2}\/[A-Z]{2}\/\d{4}\/[A-Z0-9]+\/\d+/i) ?? normalized.match(/CITES-[A-Z0-9-]+/i);
  return standalone?.[0] ?? normalized;
}

function lookupOptions(items?: Lookup[]) {
  return (items ?? []).map((item) => ({ value: item.id, label: item.name }));
}

export function StartProductionPage() {
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const pushToast = useToastStore((state) => state.push);
  const { qrText, cites, product, setCites, reset } = useProductionDraftStore();
  const [productionType, setProductionType] = useState<"sold" | "stock">("stock");
  const [quantityUsed, setQuantityUsed] = useState("");
  const [orderId, setOrderId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [outboundReasonId, setOutboundReasonId] = useState<string | number>("");
  const [destinationId, setDestinationId] = useState<string | number>("");
  const [documentTypeId, setDocumentTypeId] = useState<string | number>("");
  const [unitOfMeasureId, setUnitOfMeasureId] = useState<string | number>("");
  const [startedProduction, setStartedProduction] = useState<Production | null>(null);

  const citesNumber = useMemo(() => (qrText ? extractCitesNumber(qrText) : ""), [qrText]);

  const citesQuery = useQuery({
    queryKey: ["cites-by-number", citesNumber],
    queryFn: () => citesApi.byCitesNumber(citesNumber),
    enabled: Boolean(citesNumber) && !cites,
    retry: false,
  });

  const reasons = useQuery({ queryKey: ["outbound-reasons"], queryFn: lookupApi.outboundReasons });
  const destinations = useQuery({ queryKey: ["destinations"], queryFn: lookupApi.destinations });
  const docTypes = useQuery({ queryKey: ["outgoing-document-types"], queryFn: lookupApi.outgoingDocumentTypes });
  const units = useQuery({ queryKey: ["unit-of-measures"], queryFn: lookupApi.unitOfMeasures });

  useEffect(() => {
    if (citesQuery.data) setCites(citesQuery.data);
  }, [citesQuery.data, setCites]);

  useEffect(() => {
    if (!outboundReasonId && reasons.data?.[0]) setOutboundReasonId(reasons.data[0].id);
  }, [outboundReasonId, reasons.data]);

  useEffect(() => {
    if (!destinationId && destinations.data?.[0]) setDestinationId(destinations.data[0].id);
  }, [destinationId, destinations.data]);

  useEffect(() => {
    if (!documentTypeId && docTypes.data?.[0]) setDocumentTypeId(docTypes.data[0].id);
  }, [documentTypeId, docTypes.data]);

  const startMutation = useMutation({
    mutationFn: productionApi.start,
    onSuccess: (production) => {
      setStartedProduction(production);
      pushToast({ kind: "success", title: "Production started", description: "Timer is now managed from backend timestamps." });
      reset();
    },
    onError: () => pushToast({ kind: "error", title: "Could not start production", description: "Please verify the form and try again." }),
  });

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!cites || !product) return;
    await startMutation.mutateAsync({
      citesInboundId: cites.id,
      productId: product.id,
      productionType: productionType === "sold" ? "Sold" : "Stock",
      orderId,
      customerName,
      orderDescription: description,
      outboundReasonId,
      destinationId,
      outgoingDocumentTypeId: documentTypeId,
      quantityUsed,
      unitOfMeasureId: unitOfMeasureId || 1,
      notes,
    });
  }

  if (isAdmin) return <Navigate to="/productions" replace />;

  if (startedProduction) {
    return (
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-normal">Production started</h1>
            <p className="mt-1 text-sm text-muted">QR is ready for the workshop label</p>
          </div>
          <Button type="button" variant="secondary" size="sm" className="h-10 w-10 shrink-0 rounded-full p-0" onClick={() => navigate("/")}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <Card className="flex flex-col items-center p-5 text-center">
          <CheckCircle2 className="h-12 w-12 text-success" />
          <h2 className="mt-3 text-2xl font-semibold">Timer is running</h2>
          <p className="mt-1 text-sm leading-6 text-muted">Production #{startedProduction.id} has started successfully.</p>
          <div className="my-4 w-full">
            <BackendQrImage endpoint={`/api/productions/${startedProduction.id}/qrcode`} alt={`QR code for production ${startedProduction.id}`} showPrintButton />
          </div>
          <Button variant="ghost" className="mt-2 w-full" onClick={() => navigate("/")}>
            Close
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="pb-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Start production</h1>
          <p className="mt-1 text-sm text-muted">Compact production setup</p>
        </div>
        <Button type="button" variant="secondary" size="sm" className="h-10 w-10 shrink-0 rounded-full p-0" onClick={() => navigate("/")}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {qrText && citesQuery.isLoading ? <Skeleton className="mb-3 h-24" /> : null}

      {qrText && citesQuery.isError ? (
        <div className="mb-3">
          <EmptyState
            icon={ScanLine}
            title="CITES not found"
            description={`No inbound leather record matched ${citesNumber}. Scan again or verify the code.`}
            action={<Button onClick={() => navigate("/start-production/scan")}>Scan Again</Button>}
          />
        </div>
      ) : null}

      <div className="space-y-3">
        <StepCard number="1" title="CITES information">
          <Link to="/start-production/scan" className="block">
            <Button type="button" variant={cites ? "secondary" : "primary"} className="w-full">
              Scan QR Code
            </Button>
          </Link>
          {cites ? (
            <div className="mt-3 rounded-2xl bg-muted-soft p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="truncate text-base font-semibold">{cites.citesNumber}</p>
                <Badge className="bg-success/10 text-success">Found</Badge>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <CompactInfo label="Leather" value={cites.leatherType} />
                <CompactInfo label="Qty" value={String(cites.quantity)} />
                <CompactInfo label="Species" value={cites.species ?? "N/A"} />
                <CompactInfo label="Source" value={cites.source ?? "Inbound"} />
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs font-semibold text-muted">Scan a backend CITES QR code to load leather data.</p>
          )}
        </StepCard>

        <StepCard number="2" title="Select product">
          <Link to="/start-production/products" className="block">
            <Card className="flex items-center justify-between gap-3 p-3 shadow-none">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{product ? productLabel(product) : "Select Product"}</p>
                  {product?.description ? <p className="truncate text-xs text-muted">{product.description}</p> : null}
                  {!product ? <p className="truncate text-xs text-muted">Choose product and materials</p> : null}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted" />
            </Card>
          </Link>

          {product?.materials?.length ? (
            <div className="mt-2 space-y-1">
              {product.materials.map((material) => (
                <div key={material.name} className="flex justify-between rounded-xl bg-muted-soft px-3 py-2 text-xs">
                  <span className="font-semibold">{material.name}</span>
                  <span className="text-muted">{[material.quantity, material.unit].filter(Boolean).join(" ")}</span>
                </div>
              ))}
            </div>
          ) : null}
        </StepCard>

        <StepCard number="3" title="Production for">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setProductionType("stock")} className="text-left">
              <Card className={`p-3 shadow-none ${productionType === "stock" ? "ring-2 ring-primary" : ""}`}>
                <Warehouse className="mb-2 h-5 w-5 text-primary" />
                <p className="text-sm font-semibold">STOCK</p>
                <p className="text-xs text-muted">Inventory</p>
              </Card>
            </button>
            <button type="button" onClick={() => setProductionType("sold")} className="text-left">
              <Card className={`p-3 shadow-none ${productionType === "sold" ? "ring-2 ring-primary" : ""}`}>
                <PackageCheck className="mb-2 h-5 w-5 text-primary" />
                <p className="text-sm font-semibold">SOLD</p>
                <p className="text-xs text-muted">Customer order</p>
              </Card>
            </button>
          </div>

          {productionType === "sold" ? (
            <div className="mt-3 space-y-3">
              <Input label="Order ID" value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="ORD-0001" />
              <Input label="Customer Name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Customer" />
              <Input label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Production description" />
            </div>
          ) : null}
        </StepCard>

        <StepCard number="4" title="Outbound information">
          <div className="flex items-center gap-2 text-primary">
            <FileText className="h-4 w-4" />
            <p className="text-xs font-bold uppercase">Required details</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Input label="Quantity" value={quantityUsed} onChange={(event) => setQuantityUsed(event.target.value)} placeholder="0.0" required />
            <Select label="Unit of Measure" options={[{ value: "", label: "Select" }, ...lookupOptions(units.data)]} value={unitOfMeasureId} onChange={(event) => setUnitOfMeasureId(event.target.value)} />
          </div>
          <div className="mt-3 space-y-3">
            <Select label="Outbound Reason" options={lookupOptions(reasons.data)} value={outboundReasonId} onChange={(event) => setOutboundReasonId(event.target.value)} />
            <Select label="Destination / Location" options={lookupOptions(destinations.data)} value={destinationId} onChange={(event) => setDestinationId(event.target.value)} />
            <Select label="Document Type" options={lookupOptions(docTypes.data)} value={documentTypeId} onChange={(event) => setDocumentTypeId(event.target.value)} />
            <Input label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Optional notes" />
          </div>
        </StepCard>
      </div>

      <div className="mt-4">
        <Button type="submit" size="lg" className="w-full" disabled={!cites || !product || !quantityUsed || !unitOfMeasureId} isLoading={startMutation.isPending}>
          Start Production
        </Button>
      </div>
    </form>
  );
}

function StepCard({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <Card className="p-3">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-sm font-semibold text-white">{number}</span>
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      {children}
    </Card>
  );
}

function CompactInfo({ label, value }: { label: string; value: string }) {
  return (
    <p className="truncate">
      <span className="font-bold text-muted">{label}: </span>
      <span className="font-semibold">{value}</span>
    </p>
  );
}
