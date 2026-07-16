import { create } from "zustand";
import { useShallow } from "zustand/shallow";
import type { Hold } from "@/types/hold";
import * as api from "@/services/dropApi";

type HoldAction =
  | { type: "adding"; productId: string }
  | { type: "releasing"; holdId: string };

export type HoldStore = {
  holds: Hold[];
  pendingActions: HoldAction[];
  expiredHoldIds: string[];

  // Actions
  addHold: (productId: string, quantity?: number) => Promise<{ ok: boolean; error?: string }>;
  releaseHold: (holdId: string) => Promise<{ ok: boolean; error?: string }>;
  expireHold: (holdId: string) => void;
  clearExpiredNotification: (holdId: string) => void;
  removeHold: (holdId: string) => void;
  clearPurchasedHolds: () => void;

  // Internal helpers — call via get() only, never as Zustand selectors
  _isAddingForProduct: (productId: string) => boolean;
  _isReleasingHold: (holdId: string) => boolean;
};

export const useHoldStore = create<HoldStore>((set, get) => ({
  holds: [],
  pendingActions: [],
  expiredHoldIds: [],

  addHold: async (productId, quantity = 1) => {
    if (get()._isAddingForProduct(productId)) {
      return { ok: false, error: "Already placing a hold on this item." };
    }
    set((s) => ({
      pendingActions: [...s.pendingActions, { type: "adding", productId }],
    }));
    const result = await api.createHold(productId, quantity);
    set((s) => ({
      pendingActions: s.pendingActions.filter(
        (a) => !(a.type === "adding" && a.productId === productId)
      ),
    }));
    if (result.ok) {
      set((s) => ({ holds: [...s.holds, result.data] }));
      return { ok: true };
    }
    return { ok: false, error: result.error };
  },

  releaseHold: async (holdId) => {
    if (get()._isReleasingHold(holdId)) {
      return { ok: false, error: "Already releasing this hold." };
    }
    set((s) => ({
      pendingActions: [...s.pendingActions, { type: "releasing", holdId }],
    }));
    const result = await api.releaseHold(holdId);
    set((s) => ({
      pendingActions: s.pendingActions.filter(
        (a) => !(a.type === "releasing" && a.holdId === holdId)
      ),
    }));
    if (result.ok) {
      set((s) => ({ holds: s.holds.filter((h) => h.id !== holdId) }));
      return { ok: true };
    }
    return { ok: false, error: result.error };
  },

  expireHold: (holdId) => {
    set((s) => ({
      holds: s.holds.map((h) =>
        h.id === holdId ? { ...h, status: "expired" as const } : h
      ),
      expiredHoldIds: [...s.expiredHoldIds, holdId],
    }));
    setTimeout(() => {
      set((s) => ({ holds: s.holds.filter((h) => h.id !== holdId) }));
    }, 3000);
  },

  clearExpiredNotification: (holdId) => {
    set((s) => ({
      expiredHoldIds: s.expiredHoldIds.filter((id) => id !== holdId),
    }));
  },

  removeHold: (holdId) => {
    set((s) => ({ holds: s.holds.filter((h) => h.id !== holdId) }));
  },

  clearPurchasedHolds: () => {
    set({ holds: [] });
  },

  _isAddingForProduct: (productId) =>
    get().pendingActions.some(
      (a) => a.type === "adding" && a.productId === productId
    ),

  _isReleasingHold: (holdId) =>
    get().pendingActions.some(
      (a) => a.type === "releasing" && a.holdId === holdId
    ),
}));

// ─── Stable scalar selectors (safe to use directly in useHoldStore) ──────────
// These return primitives — React can compare them with ===, no infinite loop.

export function selectTotalHeldQuantity(s: HoldStore): number {
  return s.holds
    .filter((h) => h.status === "active")
    .reduce((sum, h) => sum + h.quantity, 0);
}

export function selectTotalHeldValue(s: HoldStore): number {
  return s.holds
    .filter((h) => h.status === "active")
    .reduce((sum, h) => sum + h.productPrice * h.quantity, 0);
}

export function selectActiveHoldsCount(s: HoldStore): number {
  return s.holds.filter((h) => h.status === "active").length;
}

// ─── Array selectors — must be used with useShallow to avoid infinite loops ──
// Usage: useHoldStore(useShallow(selectActiveHolds))
// useShallow does a shallow element-by-element compare instead of reference compare.

export function selectActiveHolds(s: HoldStore): Hold[] {
  return s.holds.filter((h) => h.status === "active");
}

// ─── Convenience hooks that wrap useShallow internally ───────────────────────
// Prefer these over raw useHoldStore for array results.

export function useActiveHolds(): Hold[] {
  return useHoldStore(useShallow(selectActiveHolds));
}
