export type ProductionStatus = "active" | "in_progress" | "paused" | "completed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  imageUrl?: string;
}

export interface CitesInbound {
  id: string;
  citesNumber: string;
  leatherType: string;
  species: string;
  quantity: number;
  source: string;
  importDetails: string;
  date: string;
  qrPreviewUrl?: string;
}

export interface LookupItem {
  id: string;
  name: string;
}

export interface PauseWindow {
  pausedAt: string;
  resumedAt?: string | null;
}

export interface Production {
  id: string;
  product: Product;
  craftsmanName: string;
  status: ProductionStatus;
  startedAt: string;
  completedAt?: string | null;
  cites: CitesInbound;
  pauseHistory: PauseWindow[];
  resumeCount: number;
  order?: {
    orderId?: string;
    customerName?: string;
    description?: string;
  };
  notes?: string;
}

export interface ProductionStartPayload {
  citesInboundId: string;
  productId: string;
  productionType: "sold" | "stock";
  orderId?: string;
  customerName?: string;
  description?: string;
  outboundReasonId: string;
  destinationId: string;
  outgoingDocumentTypeId: string;
  quantityUsed: string;
  unitOfMeasureId: string;
  notes?: string;
}
