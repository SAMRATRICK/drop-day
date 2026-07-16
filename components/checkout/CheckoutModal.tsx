"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useHoldStore } from "@/stores/holdStore";
import { CheckoutSummary } from "./CheckoutSummary";
import { CheckoutSuccess } from "./CheckoutSuccess";
import { CheckoutFailure } from "./CheckoutFailure";

export function CheckoutModal() {
  const { status, closeCheckout } = useCheckoutStore();
  const clearPurchasedHolds = useHoldStore((s) => s.clearPurchasedHolds);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = status !== "idle";
  const canClose = status !== "confirming";

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => closeButtonRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && canClose) closeCheckout();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [canClose, closeCheckout]);

  // Clear holds after successful checkout
  useEffect(() => {
    if (status === "success") {
      clearPurchasedHolds();
    }
  }, [status, clearPurchasedHolds]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-[#080810cc] backdrop-blur-md"
            onClick={canClose ? closeCheckout : undefined}
            aria-hidden="true"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", damping: 30, stiffness: 350 }}
            className={[
              "fixed inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2",
              "top-1/2 -translate-y-1/2",
              "z-[70] w-full sm:max-w-lg max-h-[90vh]",
              "bg-[#0f0f1a] border border-[#2a2a42] rounded-2xl",
              "shadow-[0_24px_80px_#00000090]",
              "flex flex-col overflow-hidden",
            ].join(" ")}
            role="dialog"
            aria-modal="true"
            aria-label="Checkout"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2a42] shrink-0">
              <h2 className="font-bold text-[#f0f0ff] tracking-tight">
                {status === "success"
                  ? "Order confirmed"
                  : status === "failure"
                  ? "Checkout failed"
                  : "Checkout"}
              </h2>
              {canClose && (
                <button
                  ref={closeButtonRef}
                  onClick={closeCheckout}
                  aria-label="Close checkout"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#4a4a6a] hover:text-[#f0f0ff] hover:bg-[#1e1e32] transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                {(status === "reviewing" || status === "confirming") && (
                  <CheckoutSummary key="summary" />
                )}
                {status === "success" && <CheckoutSuccess key="success" />}
                {status === "failure" && <CheckoutFailure key="failure" />}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
