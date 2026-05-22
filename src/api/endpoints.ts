import { http } from "@/api/http";
import type { AuthResponse, CitesInbound, Lookup, Paginated, Product, Production, StartProductionPayload, User } from "@/types";

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

type ApiAuthData = {
  token: string;
  refreshToken: string;
  email: string;
  role: string;
  userId: number;
};

function unwrapData<T>(data: T | ApiEnvelope<T>): T {
  if (data && typeof data === "object" && "data" in data) {
    return (data as ApiEnvelope<T>).data;
  }
  return data as T;
}

function unwrapItems<T>(data: unknown): T[] {
  const unwrapped = unwrapData(data);
  if (Array.isArray(unwrapped)) return unwrapped as T[];
  if (unwrapped && typeof unwrapped === "object" && "items" in unwrapped && Array.isArray((unwrapped as { items: unknown }).items)) {
    return (unwrapped as { items: T[] }).items;
  }
  return [];
}

function unwrapPage<T>(data: unknown): Paginated<T> {
  const unwrapped = unwrapData(data);
  if (Array.isArray(unwrapped)) return { items: unwrapped as T[] };
  if (unwrapped && typeof unwrapped === "object" && "items" in unwrapped) {
    return unwrapped as Paginated<T>;
  }
  return { items: [] };
}

function mapAuth(data: ApiEnvelope<ApiAuthData> | ApiAuthData): AuthResponse {
  const auth = unwrapData(data);
  return {
    accessToken: auth.token,
    refreshToken: auth.refreshToken,
    user: {
      id: auth.userId,
      username: auth.email,
      email: auth.email,
      fullName: auth.email,
      role: auth.role,
    },
  };
}

function mapLookup(item: any): Lookup {
  return {
    id: item.id ?? item.value ?? item[Object.keys(item).find((key) => key.toLowerCase().endsWith("id")) ?? "id"],
    name: item.name ?? item.label ?? item.code ?? "Unnamed",
  };
}

function mapProduct(item: any): Product {
  const code = item.productCode ?? item.code ?? String(item.id ?? item.productId ?? "");
  const title = item.productTitle ?? item.title ?? item.productName ?? item.name ?? "";
  return {
    id: item.id ?? item.productId,
    name: title,
    code,
    description: item.description || undefined,
    imageUrl: item.imageUrl ?? undefined,
    category: item.categoryName ?? item.category ?? undefined,
    gender: item.genderName ?? item.gender ?? undefined,
    materials: item.materials?.map((material: any) => ({
      name: material.materialName ?? material.name ?? "Material",
      quantity: String(material.quantityRequired ?? material.quantity ?? ""),
      unit: material.unitOfMeasureName ?? material.unitOfMeasureCode ?? material.unit,
    })),
  };
}

function mapCites(item: any): CitesInbound {
  return {
    id: item.id ?? item.citesInboundId,
    serialNumber: item.citesInboundSerialNo,
    citesNumber: item.citesNumber,
    leatherType: item.leatherTypeName ?? item.leatherType ?? "Leather",
    scientificName: item.scientificName,
    commonName: item.commonName,
    species: item.scientificName ?? item.commonName ?? item.species,
    color: item.colorName ?? item.color,
    quantity: item.quantityDisplay ?? item.quantityReceived ?? item.quantity ?? "",
    quantityRaw: item.quantityReceived ?? item.quantity,
    unitOfMeasureId: item.unitOfMeasureId,
    unitOfMeasureCode: item.unitOfMeasureCode,
    source: item.sourceName ?? item.source,
    acquisitionType: item.acquisitionTypeName,
    documentType: item.documentTypeName,
    importDetails: item.citesDetails ?? item.notes ?? item.importDetails,
    date: item.issueDate ?? item.createdAt ?? item.date,
    qrPreview: item.qrPreview,
    usageHistories: item.usageHistories?.map((history: any) => ({
      productionId: history.productionId,
      outboundSerialNumber: history.outboundSerialNumber,
      productCode: history.productCode,
      craftsmanName: history.craftsmanName,
      quantityUsed: history.quantityUsed,
      unitOfMeasureName: history.unitOfMeasureName,
      usedDate: history.usedDate,
      notes: history.notes,
    })),
  };
}

function mapStatus(status: string | undefined): Production["status"] {
  if (status === "Paused") return "paused";
  if (status === "Completed") return "completed";
  if (status === "InProgress") return "in_progress";
  return "active";
}

function mapProduction(item: any): Production {
  return {
    id: item.id ?? item.productionId,
    outboundSerialNumber: item.outboundSerialNumber,
    productName: item.productTitle ?? item.title ?? item.productName ?? item.product?.productTitle ?? item.product?.title ?? item.product?.productName ?? item.product?.name ?? item.productCode ?? item.product?.productCode ?? "Production",
    productCode: item.productCode ?? item.product?.productCode,
    craftsmanName: item.craftsmanName ?? item.userName ?? item.createdBy,
    status: mapStatus(item.status),
    productionType: item.productionType,
    startedAt: item.createdAt ?? item.startedAt ?? item.startTime,
    completedAt: item.completedAt ?? item.completionTime ?? null,
    totalWorkingHours: item.totalWorkingHours,
    activeStartTime: item.activeStartTime,
    citesInboundSerialNo: item.citesInboundSerialNo,
    citesNumber: item.citesNumber ?? item.cites?.citesNumber ?? "Not linked",
    leatherType: item.leatherTypeName,
    color: item.colorName,
    outboundReasonName: item.outboundReasonName,
    outgoingDocumentTypeName: item.outgoingDocumentTypeName,
    destinationName: item.destinationName,
    activeSeconds: item.activeSeconds,
    pauseSeconds: item.pauseSeconds ?? item.totalPausedSeconds,
    resumeCount: item.resumeCount,
    pausedAt: item.pausedAt,
    totalSeconds: item.totalSeconds,
    product: item.product ? mapProduct(item.product) : undefined,
    cites: item.cites ? mapCites(item.cites) : undefined,
    orderId: item.orderId,
    customerName: item.customerName,
    description: item.orderDescription ?? item.description,
    notes: item.notes,
    workLogs: item.workLogs?.map((log: any) => ({
      id: log.productionWorkLogId,
      startTime: log.startTime,
      endTime: log.endTime,
      hoursWorked: log.hoursWorked,
      pauseReason: log.pauseReason,
    })),
    timeline: item.timeline,
  };
}

export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await http.post<ApiEnvelope<ApiAuthData>>("/api/auth/login", { email, password });
    return mapAuth(data);
  },
  refresh: async (refreshToken: string) => {
    const { data } = await http.post<ApiEnvelope<ApiAuthData>>("/api/auth/refresh", { refreshToken });
    return mapAuth(data);
  },
  logout: async (refreshToken: string) => {
    await http.post("/api/auth/logout", { refreshToken });
  },
  changePassword: async (payload: { currentPassword: string; newPassword: string }) => {
    const { data } = await http.put("/api/auth/change-password", payload);
    return data;
  },
};

export const userApi = {
  me: async () => {
    const { data } = await http.get<ApiEnvelope<any> | any>("/api/users/me");
    const user = unwrapData(data);
    return {
      id: user.id ?? user.userId,
      fullName: user.fullName ?? user.email ?? "Mespecta Worker",
      username: user.username ?? user.email,
      email: user.email,
      role: user.role,
    } satisfies User;
  },
};

export const lookupApi = {
  outboundReasons: async () => unwrapItems<any>((await http.get("/api/outbound-reasons")).data).map(mapLookup),
  destinations: async () => unwrapItems<any>((await http.get("/api/destinations")).data).map(mapLookup),
  outgoingDocumentTypes: async () => unwrapItems<any>((await http.get("/api/outgoing-document-types")).data).map(mapLookup),
  productCategories: async () => unwrapItems<any>((await http.get("/api/product-categories")).data).map(mapLookup),
  productGenders: async () => unwrapItems<any>((await http.get("/api/product-genders")).data).map(mapLookup),
  unitOfMeasures: async () => unwrapItems<any>((await http.get("/api/unit-of-measures")).data).map(mapLookup),
};

export const productApi = {
  list: async (params: { search?: string; pageNumber?: number; pageSize?: number; categoryId?: string | number; genderId?: string | number }) => {
    const { data } = await http.get("/api/products", {
      params: {
        Search: params.search,
        PageNumber: params.pageNumber,
        PageSize: params.pageSize,
        CategoryId: params.categoryId,
        GenderId: params.genderId,
      },
    });
    const page = unwrapPage<any>(data);
    return { ...page, items: page.items.map(mapProduct) };
  },
  details: async (id: string | number) => {
    const { data } = await http.get(`/api/products/${id}`);
    return mapProduct(unwrapData(data));
  },
};

export const citesApi = {
  list: async (params: { search?: string; pageNumber?: number; pageSize?: number }) => {
    const { data } = await http.get("/api/cites-inbounds", {
      params: {
        Search: params.search,
        PageNumber: params.pageNumber,
        PageSize: params.pageSize,
      },
    });
    const page = unwrapPage<any>(data);
    return { ...page, items: page.items.map(mapCites) };
  },
  details: async (id: string | number) => {
    const { data } = await http.get(`/api/cites-inbounds/${id}`);
    return mapCites(unwrapData(data));
  },
  byCitesNumber: async (citesNumber: string) => {
    const { data } = await http.get(`/api/cites-inbounds/by-cites-number/${encodeURIComponent(citesNumber)}`);
    return mapCites(unwrapData(data));
  },
  qrCode: async (id: string | number) => {
    const { data } = await http.get<string>(`/api/cites-inbounds/${id}/qrcode`);
    return data;
  },
};

export const productionApi = {
  start: async (payload: StartProductionPayload) => {
    const { data } = await http.post("/api/productions/start", payload);
    return mapProduction(unwrapData(data));
  },
  my: async (status?: string) => {
    const { data } = await http.get("/api/productions/my", { params: { status } });
    return unwrapItems<any>(data).map(mapProduction);
  },
  listPage: async (params?: { status?: string; pageNumber?: number; pageSize?: number }) => {
    const { data } = await http.get("/api/productions", {
      params: {
        Status: params?.status,
        PageNumber: params?.pageNumber ?? 1,
        PageSize: params?.pageSize ?? 20,
      },
    });
    const page = unwrapPage<any>(data);
    return { ...page, items: page.items.map(mapProduction) };
  },
  list: async (params?: { status?: string; pageNumber?: number; pageSize?: number }) => {
    return (await productionApi.listPage(params)).items;
  },
  details: async (id: string | number) => {
    const { data } = await http.get(`/api/productions/${id}/details`);
    return mapProduction(unwrapData(data));
  },
  pause: async (id: string | number, reason: string) => {
    const { data } = await http.post(`/api/productions/${id}/pause`, { reason });
    return mapProduction(unwrapData(data));
  },
  resume: async (id: string | number) => {
    const { data } = await http.post(`/api/productions/${id}/resume`);
    return mapProduction(unwrapData(data));
  },
  complete: async (id: string | number) => {
    const { data } = await http.post(`/api/productions/${id}/complete`);
    return mapProduction(unwrapData(data));
  },
  qrCode: async (id: string | number) => {
    const { data } = await http.get<string>(`/api/productions/${id}/qrcode`);
    return data;
  },
};
