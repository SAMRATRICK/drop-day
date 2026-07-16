import { create } from "zustand";
import type { CheckoutOrder } from "@/types/checkout";
import type { Hold } from "@/types/hold";
import * as api from "@/services/dropApi";

type CheckoutStatus = "idle" | "reviewing" | "confirming" | "success" | "failure";

type CheckoutFailureInfo = {
  message: string;
  expiredHolds: Hold[];
};

type CheckoutStore = {
  status: CheckoutStatus;
  order: CheckoutOrder | null;
  failure: CheckoutFailureInfo | null;
  isSubmitting: boolean;

  openCheckout: () => void;
  closeCheckout: () => void;
  confirmCheckout: (currentHolds: Hold[]) => Promise<void>;
  reset: () => void;
};

export const useCheckoutStore = create<CheckoutStore>((set, get) => ({
  status: "idle",
  order: null,
  failure: null,
  isSubmitting: false,

  openCheckout: () => {
    set({ status: "reviewing", failure: null });
  },

  closeCheckout: () => {
    const { status } = get();
    // Don't close during active submission
    if (status === "confirming") return;
    set({ status: "idle", failure: null });
  },

  confirmCheckout: async (currentHolds: Hold[]) => {
    if (get().isSubmitting) return;

    set({ isSubmitting: true, status: "confirming" });

    const result = await api.checkout();

    set({ isSubmitting: false });

    if (result.ok) {
      const data = result.data as CheckoutOrder;
      set({ status: "success", order: data, failure: null });
    } else {
      if (result.code === "CHECKOUT_HOLD_EXPIRED") {
        // Identify which holds may have expired (client informs which ones were close)
        const now = Date.now();
        const expiredHolds = currentHolds.filter((h) => h.expiresAt <= now);
        set({
          status: "failure",
          failure: {
            message:
              "One or more holds expired while you were checking out. Those items have been released back into the drop.",
            expiredHolds,
          },
        });
      } else if (result.code === "CHECKOUT_NETWORK_ERROR") {
        set({
          status: "failure",
          failure: {
            message: "A network error occurred during checkout. Please try again.",
            expiredHolds: [],
          },
        });
      } else {
        set({
          status: "failure",
          failure: {
            message: result.error || "Checkout could not be completed.",
            expiredHolds: [],
          },
        });
      }
    }
  },

  reset: () => {
    set({ status: "idle", order: null, failure: null, isSubmitting: false });
  },
}));
