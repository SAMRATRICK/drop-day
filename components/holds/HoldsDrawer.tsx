"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, Clock } from "lucide-react";
import {
  useHoldStore,
  selectTotalHeldValue,
  selectActiveHoldsCount,
} from "@/stores/holdStore";
import { useUiStore } from "@/stores/uiStore";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { HoldItem } from "./HoldItem";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";

export function HoldsDrawer() {
  const isOpen = useUiStore((s) => s.isCartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const holds = useHoldStore((s) => s.holds);
  const activeHoldsCount = useHoldStore(selectActiveHoldsCount);
  const totalValue = useHoldStore(selectTotalHeldValue);
  const openCheckout = useCheckoutStore((s) => s.openCheckout);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => closeButtonRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeCart();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  const handleCheckout = () => {
    closeCart();
    openCheckout();
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#080810bb] backdrop-blur-sm"
            onClick={closeCart}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            ref={drawerRef}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={[
              "fixed top-0 right-0 h-full z-50",
              "w-full sm:w-96",
              "bg-[#0f0f1a] border-l border-[#2a2a42]",
              "flex flex-col",
            ].join(" ")}
            role="dialog"
            aria-modal="true"
            aria-label="Your holds"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2a2a42] shrink-0">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-[#6c63ff]" />
                <h2 className="font-semibold text-[#f0f0ff]">Active Holds</h2>
                {activeHoldsCount > 0 && (
                  <span className="text-xs font-bold bg-[#6c63ff] text-white rounded-full px-2 py-0.5">
                    {activeHoldsCount}
                  </span>
                )}
              </div>
              <button
                ref={closeButtonRef}
                onClick={closeCart}
                aria-label="Close holds panel"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#4a4a6a] hover:text-[#f0f0ff] hover:bg-[#1e1e32] transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Hold list */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              <AnimatePresence mode="popLayout">
                {holds.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center h-full py-16 text-center"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-[#161626] border border-[#2a2a42] flex items-center justify-center mb-4">
                      <ShoppingBag size={24} className="text-[#4a4a6a]" />
                    </div>
                    <p className="text-sm font-medium text-[#8888aa] mb-1">
                      No active holds
                    </p>
                    <p className="text-xs text-[#4a4a6a]">
                      Add items from the drop to start a hold.
                    </p>
                  </motion.div>
                ) : (
                  holds.map((hold) => <HoldItem key={hold.id} hold={hold} />)
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {activeHoldsCount > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-t border-[#2a2a42] px-5 py-4 space-y-3 shrink-0 bg-[#0f0f1a]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#8888aa]">Subtotal</span>
                  <span className="text-base font-bold text-[#f0f0ff]">
                    {formatPrice(totalValue)}
                  </span>
                </div>
                <p className="text-[11px] text-[#4a4a6a] leading-relaxed">
                  Holds expire in 60 seconds. Payment is only processed at checkout.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleCheckout}
                  aria-label="Proceed to checkout"
                >
                  <ShoppingBag size={16} />
                  Checkout — {formatPrice(totalValue)}
                </Button>
              </motion.div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
