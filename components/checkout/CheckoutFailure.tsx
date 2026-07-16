"use client";

import { motion } from "framer-motion";
import { XCircle, RotateCcw, ArrowLeft } from "lucide-react";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useUiStore } from "@/stores/uiStore";
import { Button } from "@/components/ui/Button";

export function CheckoutFailure() {
  const { failure, reset, openCheckout } = useCheckoutStore();
  const openCart = useUiStore((s) => s.openCart);

  if (!failure) return null;

  const handleRetry = () => {
    reset();
    // Give user a moment to review holds before re-opening checkout
    setTimeout(() => openCheckout(), 300);
  };

  const handleBackToCart = () => {
    reset();
    openCart();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="px-6 py-6 space-y-5"
    >
      {/* Error icon */}
      <div className="flex flex-col items-center gap-3 py-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 15, stiffness: 300 }}
          className="w-16 h-16 rounded-full bg-[#ff444420] border border-[#ff444440] flex items-center justify-center"
        >
          <XCircle size={32} className="text-[#ff4444]" />
        </motion.div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-[#f0f0ff]">Checkout failed</h3>
        </div>
      </div>

      {/* Error message */}
      <div className="p-4 rounded-xl bg-[#ff444410] border border-[#ff444430]">
        <p className="text-sm text-[#f0f0ff] leading-relaxed">{failure.message}</p>
      </div>

      {/* Expired holds list */}
      {failure.expiredHolds.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-widest uppercase text-[#8888aa]">
            Expired items
          </p>
          {failure.expiredHolds.map((hold) => (
            <div
              key={hold.id}
              className="flex items-center gap-2 p-3 rounded-xl bg-[#ff444408] border border-[#ff444420]"
            >
              <div className="w-2 h-2 rounded-full bg-[#ff4444]" />
              <div>
                <p className="text-sm font-medium text-[#f0f0ff]">
                  {hold.productName}
                </p>
                <p className="text-xs text-[#ff4444]">Hold expired</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-[#4a4a6a] leading-relaxed">
        Your remaining active holds are still valid. You can review them and
        attempt checkout again, or go back to the drop to re-add items.
      </p>

      {/* Actions */}
      <div className="space-y-2">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleRetry}
          aria-label="Try checkout again"
        >
          <RotateCcw size={16} />
          Try again
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onClick={handleBackToCart}
        >
          <ArrowLeft size={16} />
          Back to holds
        </Button>
      </div>
    </motion.div>
  );
}
