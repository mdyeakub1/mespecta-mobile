import { api } from "@/api/client";
import { lookupItems, mockCites, mockProductions, mockProducts, mockUser } from "@/api/mockData";
import type { CitesInbound, LookupItem, Product, Production, ProductionStartPayload, User } from "@/types/domain";

const useMocks = import.meta.env.VITE_USE_MOCKS === "true";

const fallback = async <T>(request: Promise<{ data: T }>, mock: T): Promise<T> => {
  try {
    const response = await request;
    return response.data;
  } catch {
    if (!useMocks) throw new Error("Real API request failed.");
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    return mock;
  }
};

const unwrapList = <T>(value: unknown): T[] => {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const objectValue = value as Record<string, unknown>;
    for (const key of ["items", "data", "results", "records"]) {
      if (Array.isArray(objectValue[key])) return objectValue[key] as T[];
    }
  }
  return [];
};

const normalizeLookup = (item: Record<string, unknown>): LookupItem => ({
  id: String(item.id ?? item.value ?? item.lookupId ?? ""),
  name: String(item.name ?? item.description ?? item.title ?? item.label ?? "Unnamed"),
});

const normalizeProduct = (item: Record<string, unknown>): Product => ({
  id: String(item.id ?? item.productId ?? ""),
  name: String(item.name ?? item.productName ?? item.productCode ?? item.description ?? "Unnamed product"),
  category: String((item.category as Record<string, unknown> | undefined)?.name ?? item.categoryName ?? item.category ?? "Leather goods"),
  imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : undefined,
});

const normalizeCites = (item: Record<string, unknown>): CitesInbound => ({
  id: String(item.id ?? item.citesInboundId ?? ""),
  citesNumber: String(item.citesNumber ?? item.number ?? ""),
  leatherType: String((item.leatherType as Record<string, unknown> | undefined)?.name ?? item.leatherTypeName ?? item.leatherType ?? "Leather"),
  species: String(item.scientificName ?? item.species ?? item.commonName ?? "Species not set"),
  quantity: Number(item.quantity ?? item.quantityReceived ?? item.numberOfSkins ?? 0),
  source: String((item.source as Record<string, unknown> | undefined)?.name ?? item.sourceName ?? item.source ?? "Source not set"),
  importDetails: String(item.importDetails ?? item.citesDetails ?? item.identification ?? item.notes ?? "No import details"),
  date: String(item.date ?? item.issueDate ?? item.createdAt ?? new Date().toISOString()),
  qrPreviewUrl: typeof item.qrPreviewUrl === "string" ? item.qrPreviewUrl : undefined,
});

const normalizeProductionStatus = (status: unknown): Production["status"] => {
  const value = String(status ?? "").toLowerCase();
  if (value === "paused") return "paused";
  if (value === "completed") return "completed";
  if (value === "inprogress" || value === "in_progress") return "in_progress";
  return "active";
};

const normalizeProduction = (item: Record<string, unknown>): Production => {
  const productSource = (item.product ?? item.finishedProduct ?? {}) as Record<string, unknown>;
  const citesSource = (item.citesInbound ?? item.cites ?? {}) as Record<string, unknown>;
  const rawPauses = unwrapList<Record<string, unknown>>(item.pauseHistory ?? item.pauses ?? []);

  return {
    id: String(item.id ?? item.productionId ?? ""),
    product: normalizeProduct(productSource),
    craftsmanName: String(item.craftsmanName ?? (item.craftsman as Record<string, unknown> | undefined)?.name ?? item.workerName ?? "Craftsman"),
    status: normalizeProductionStatus(item.status),
    startedAt: String(item.startedAt ?? item.startTime ?? item.createdAt ?? new Date().toISOString()),
    completedAt: item.completedAt || item.completionTime ? String(item.completedAt ?? item.completionTime) : null,
    cites: normalizeCites(citesSource),
    pauseHistory: rawPauses.map((pause) => ({
      pausedAt: String(pause.pausedAt ?? pause.pauseTime ?? pause.startedAt ?? new Date().toISOString()),
      resumedAt: pause.resumedAt || pause.resumeTime ? String(pause.resumedAt ?? pause.resumeTime) : null,
    })),
    resumeCount: Number(item.resumeCount ?? rawPauses.filter((pause) => pause.resumedAt || pause.resumeTime).length),
    order: {
      orderId: item.orderId ? String(item.orderId) : undefined,
      customerName: item.customerName ? String(item.customerName) : undefined,
      description: item.orderDescription || item.description ? String(item.orderDescription ?? item.description) : undefined,
    },
    notes: item.notes ? String(item.notes) : undefined,
  };
};

export const mespectaApi = {
  login: async (email: string, password: string) => {
    if (!email || !password) throw new Error("Enter email and password.");
    if (useMocks) {
      return {
        accessToken: "mock-access-token",
        refreshToken: "mock-refresh-token",
        user: mockUser,
      };
    }
    const response = await api.post("/api/auth/login", { email, password });
    const payload = response.data as Record<string, unknown>;
    return {
      accessToken: String(payload.accessToken ?? payload.token ?? payload.jwt ?? ""),
      refreshToken: String(payload.refreshToken ?? ""),
      user: (payload.user as User | undefined) ?? mockUser,
    };
  },
  refresh: async (refreshToken?: string | null) =>
    fallback(api.post("/api/auth/refresh", { refreshToken }), {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
    }),
  logout: async () => fallback(api.post("/api/auth/logout"), { ok: true }),
  changePassword: async (payload: { currentPassword: string; newPassword: string }) =>
    fallback(api.post("/api/auth/change-password", payload), { ok: true }),
  me: async (): Promise<User> => fallback(api.get("/api/users/me"), mockUser),
  products: async (): Promise<Product[]> => fallback(api.get("/api/products").then((response) => ({ data: unwrapList<Record<string, unknown>>(response.data).map(normalizeProduct) })), mockProducts),
  cites: async (): Promise<CitesInbound[]> => fallback(api.get("/api/cites-inbounds").then((response) => ({ data: unwrapList<Record<string, unknown>>(response.data).map(normalizeCites) })), mockCites),
  citesByNumber: async (citesNumber: string): Promise<CitesInbound | null> => {
    const found = mockCites.find((item) => item.citesNumber.toLowerCase() === citesNumber.toLowerCase()) ?? mockCites[0];
    return fallback(api.get(`/api/cites-inbounds/by-cites-number/${encodeURIComponent(citesNumber)}`).then((response) => ({ data: normalizeCites(response.data as Record<string, unknown>) })), found);
  },
  citesDetails: async (id: string): Promise<CitesInbound> =>
    fallback(api.get(`/api/cites-inbounds/${id}`).then((response) => ({ data: normalizeCites(response.data as Record<string, unknown>) })), mockCites.find((item) => item.id === id) ?? mockCites[0]),
  productions: async (): Promise<Production[]> => fallback(api.get("/api/productions/my").then((response) => ({ data: unwrapList<Record<string, unknown>>(response.data).map(normalizeProduction) })), mockProductions),
  productionDetails: async (id: string): Promise<Production> =>
    fallback(api.get(`/api/productions/${id}/details`).then((response) => ({ data: normalizeProduction(response.data as Record<string, unknown>) })), mockProductions.find((item) => item.id === id) ?? mockProductions[0]),
  startProduction: async (payload: ProductionStartPayload): Promise<Production> =>
    fallback(api.post("/api/productions/start", {
      productId: Number(payload.productId),
      citesInboundId: Number(payload.citesInboundId),
      productionType: payload.productionType === "sold" ? "Sold" : "Stock",
      customerName: payload.customerName || null,
      orderId: payload.orderId || null,
      orderDescription: payload.description || null,
      outboundReasonId: payload.outboundReasonId ? Number(payload.outboundReasonId) : null,
      outgoingDocumentTypeId: payload.outgoingDocumentTypeId ? Number(payload.outgoingDocumentTypeId) : null,
      destinationId: payload.destinationId ? Number(payload.destinationId) : null,
      quantityUsed: payload.quantityUsed || "1",
      unitOfMeasureId: payload.unitOfMeasureId ? Number(payload.unitOfMeasureId) : 1,
      notes: payload.notes || null,
    }).then((response) => ({ data: normalizeProduction(response.data as Record<string, unknown>) })), {
      id: `prod-${Date.now()}`,
      product: mockProducts.find((item) => item.id === payload.productId) ?? mockProducts[0],
      craftsmanName: mockUser.name,
      status: "active",
      startedAt: new Date().toISOString(),
      cites: mockCites.find((item) => item.id === payload.citesInboundId) ?? mockCites[0],
      pauseHistory: [],
      resumeCount: 0,
      order: { orderId: payload.orderId, customerName: payload.customerName, description: payload.description },
      notes: payload.notes,
    }),
  pauseProduction: async (id: string) => fallback(api.post(`/api/productions/${id}/pause`, { reason: "Paused from mobile app" }), { ok: true }),
  resumeProduction: async (id: string) => fallback(api.post(`/api/productions/${id}/resume`), { ok: true }),
  completeProduction: async (id: string) => fallback(api.post(`/api/productions/${id}/complete`), { ok: true }),
  citesQrCodeUrl: async (id: string): Promise<string | null> => {
    try {
      const response = await api.get(`/api/cites-inbounds/${id}/qrcode`, { responseType: "blob" });
      return URL.createObjectURL(response.data);
    } catch {
      return null;
    }
  },
  productionQrCodeUrl: async (id: string): Promise<string | null> => {
    try {
      const response = await api.get(`/api/productions/${id}/qrcode`, { responseType: "blob" });
      return URL.createObjectURL(response.data);
    } catch {
      return null;
    }
  },
  outboundReasons: async (): Promise<LookupItem[]> => fallback(api.get("/api/outbound-reasons").then((response) => ({ data: unwrapList<Record<string, unknown>>(response.data).map(normalizeLookup) })), lookupItems),
  destinations: async (): Promise<LookupItem[]> => fallback(api.get("/api/destinations").then((response) => ({ data: unwrapList<Record<string, unknown>>(response.data).map(normalizeLookup) })), lookupItems),
  documentTypes: async (): Promise<LookupItem[]> => fallback(api.get("/api/outgoing-document-types").then((response) => ({ data: unwrapList<Record<string, unknown>>(response.data).map(normalizeLookup) })), lookupItems),
  unitsOfMeasure: async (): Promise<LookupItem[]> => fallback(api.get("/api/unit-of-measures").then((response) => ({ data: unwrapList<Record<string, unknown>>(response.data).map(normalizeLookup) })), lookupItems),
};
