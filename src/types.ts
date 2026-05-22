export type ProductionStatus = "active" | "in_progress" | "paused" | "completed";

export type User = {
  id: string | number;
  fullName: string;
  username: string;
  email?: string;
  role?: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

export type CitesInbound = {
  id: string | number;
  serialNumber?: string;
  citesNumber: string;
  leatherType: string;
  scientificName?: string;
  commonName?: string;
  species?: string;
  color?: string;
  quantity: number | string;
  quantityRaw?: string;
  unitOfMeasureId?: string | number;
  unitOfMeasureCode?: string;
  source?: string;
  acquisitionType?: string;
  documentType?: string;
  importDetails?: string;
  date?: string;
  qrPreview?: string;
  usageHistories?: Array<{
    productionId: string | number;
    outboundSerialNumber?: string;
    productCode?: string;
    craftsmanName?: string;
    quantityUsed?: string;
    unitOfMeasureName?: string;
    usedDate?: string;
    notes?: string | null;
  }>;
};

export type Product = {
  id: string | number;
  name: string;
  code: string;
  description?: string;
  imageUrl?: string;
  category?: string;
  gender?: string;
  materials?: Array<{ name: string; quantity?: string; unit?: string }>;
};

export type Lookup = {
  id: string | number;
  name: string;
};

export type Production = {
  id: string | number;
  outboundSerialNumber?: string;
  productName: string;
  productCode?: string;
  craftsmanName?: string;
  status: ProductionStatus;
  productionType?: "Stock" | "Sold" | string;
  startedAt: string;
  completedAt?: string | null;
  totalWorkingHours?: number;
  activeStartTime?: string | null;
  citesInboundSerialNo?: string;
  citesNumber: string;
  leatherType?: string;
  color?: string;
  outboundReasonName?: string;
  outgoingDocumentTypeName?: string;
  destinationName?: string;
  activeSeconds?: number;
  pauseSeconds?: number;
  resumeCount?: number;
  pausedAt?: string | null;
  totalSeconds?: number;
  product?: Product;
  cites?: CitesInbound;
  orderId?: string;
  customerName?: string;
  description?: string;
  notes?: string;
  workLogs?: Array<{
    id?: string | number;
    startTime?: string;
    endTime?: string | null;
    hoursWorked?: number;
    pauseReason?: string | null;
  }>;
  timeline?: Array<{ label: string; at: string; status?: ProductionStatus }>;
};

export type Paginated<T> = {
  items: T[];
  totalCount?: number;
  pageNumber?: number;
  pageSize?: number;
};

export type StartProductionPayload = {
  citesInboundId: string | number;
  productId: string | number;
  productionType: "Sold" | "Stock";
  orderId?: string;
  customerName?: string;
  orderDescription?: string;
  outboundReasonId?: string | number;
  destinationId?: string | number;
  outgoingDocumentTypeId?: string | number;
  quantityUsed: string;
  unitOfMeasureId: string | number;
  notes?: string;
};
