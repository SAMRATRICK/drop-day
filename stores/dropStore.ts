import { create } from "zustand";
import type { Product } from "@/types/product";
import * as api from "@/services/dropApi";

type LoadingState = "idle" | "loading" | "success" | "error";

type DropStore = {
  products: Product[];
  loadingState: LoadingState;
  error: string | null;
  lastFetched: number | null;

  // Actions
  fetchProducts: () => Promise<void>;
  updateProductStock: (productId: string, availableStock: number) => void;
  updateProductWatchers: (productId: string, count: number) => void;
  promoteUpcomingProducts: () => void;
};

export const useDropStore = create<DropStore>((set, get) => ({
  products: [],
  loadingState: "idle",
  error: null,
  lastFetched: null,

  fetchProducts: async () => {
    set({ loadingState: "loading", error: null });
    const result = await api.getProducts();
    if (result.ok) {
      set({
        products: result.data,
        loadingState: "success",
        lastFetched: Date.now(),
        error: null,
      });
    } else {
      set({ loadingState: "error", error: result.error });
    }
  },

  updateProductStock: (productId, availableStock) => {
    set((state) => ({
      products: state.products.map((p) => {
        if (p.id !== productId) return p;
        const newStatus =
          availableStock === 0
            ? "sold_out"
            : p.status === "sold_out" && availableStock > 0
            ? "live"
            : p.status;
        return { ...p, availableStock, status: newStatus };
      }),
    }));
  },

  updateProductWatchers: (productId, count) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? { ...p, watcherCount: count } : p
      ),
    }));
  },

  promoteUpcomingProducts: () => {
    const now = Date.now();
    set((state) => ({
      products: state.products.map((p) => {
        if (p.status === "upcoming" && p.dropAt <= now) {
          return { ...p, status: "live" };
        }
        return p;
      }),
    }));
  },
}));
