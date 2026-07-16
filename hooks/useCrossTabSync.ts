"use client";

import { useEffect } from "react";
import { listenForSyncEvents } from "@/lib/broadcastSync";
import { useDropStore } from "@/stores/dropStore";
import { useHoldStore } from "@/stores/holdStore";
import { useUiStore } from "@/stores/uiStore";

/**
 * Cross-tab sync hook.
 *
 * Listens for BroadcastChannel messages from other tabs.
 * On receiving a relevant event, refreshes local state from the API.
 *
 * The API is always the authority. This hook only triggers re-reads —
 * it never directly modifies inventory or hold state based on another
 * tab's local data.
 */
export function useCrossTabSync() {
  const fetchProducts = useDropStore((s) => s.fetchProducts);
  const removeHold = useHoldStore((s) => s.removeHold);
  const addToast = useUiStore((s) => s.addToast);

  useEffect(() => {
    const unsub = listenForSyncEvents((message) => {
      switch (message.type) {
        case "HOLD_RELEASED":
        case "HOLD_EXPIRED":
          // Another tab released/expired a hold — remove from this tab's state
          removeHold(message.holdId);
          break;

        case "CHECKOUT_COMPLETED":
          // Another tab completed checkout — refresh products and clear this tab's holds
          fetchProducts();
          addToast(
            "Checkout completed in another tab. Stock has been updated.",
            "info"
          );
          break;

        case "STOCK_UPDATE":
          // Another tab triggered a stock update
          useDropStore
            .getState()
            .updateProductStock(message.productId, message.availableStock);
          break;

        default:
          break;
      }
    });

    return unsub;
  }, [fetchProducts, removeHold, addToast]);
}
