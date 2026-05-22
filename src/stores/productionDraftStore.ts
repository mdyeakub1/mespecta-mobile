import { create } from "zustand";
import type { CitesInbound, Product } from "@/types";

type ProductionDraftState = {
  qrText?: string;
  cites?: CitesInbound;
  product?: Product;
  setQrText: (value?: string) => void;
  setCites: (value?: CitesInbound) => void;
  setProduct: (value?: Product) => void;
  reset: () => void;
};

export const useProductionDraftStore = create<ProductionDraftState>((set) => ({
  setQrText: (qrText) => set({ qrText }),
  setCites: (cites) => set({ cites }),
  setProduct: (product) => set({ product }),
  reset: () => set({ qrText: undefined, cites: undefined, product: undefined }),
}));
