"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Clock, AlertTriangle } from "lucide-react";
import { useCheckoutStore } from "@/stores/checkoutStore";
import {
  useHoldStore,
  useActiveHolds,
  selectTotalHeldValue,
} from "@/stores/holdStore";
import { HoldTimer } from "@/components/holds/HoldTimer";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";

export function CheckoutSummary() {
  const { confirmCheckout, status } = useCheckoutStore();
  const activeHolds = useActiveHolds();
  const totalValue = useHoldStore(selectTotalHeldValue);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const isConfirming = status === "confirming";

  const handleConfirm = () => {
    confirmCheckout(activeHolds);
  };

  if (activeHolds.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-[#8888aa] text-sm">No active holds to checkout.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="px-6 py-5 space-y-5"
    >
      {/* Items */}
      <div className="space-y-3">
        <p className="text-xs font-bold tracking-widest uppercase text-[#8888aa]">
          Your holds ({activeHolds.length})
        </p>
        {activeHolds.map((hold) => (
          <div
            key={hold.id}
            className="flex items-center gap-3 p-3 rounded-xl bg-[#161626] border border-[#2a2a42]"
          >
            <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[#1e1e32] shrink-0">
              {!imgErrors[hold.id] ? (
                <Image
                  src={hold.productImage}
                  alt={hold.productName}
                  fill
                  className="object-cover"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, [hold.id]: true }))
                  }
                  sizes="56px"
                />
              ) : (
                <div className="w-full h-full bg-[#2a2a42]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#f0f0ff] truncate">
                {hold.productName}
              </p>
              <p className="text-xs text-[#8888aa]">
                Qty {hold.quantity} · {formatPrice(hold.productPrice * hold.quantity)}
              </p>
            </div>
            <HoldTimer
              holdId={hold.id}
              productName={hold.productName}
              expiresAt={hold.expiresAt}
            />
          </div>
        ))}
      </div>

      {/* Warning */}
      <div className="flex items-start gap-2.5 px-3 py-3 rounded-xl bg-[#ffb80010] border border-[#ffb80020]">
        <AlertTriangle size={14} className="text-[#ffb800] shrink-0 mt-0.5" />
        <p className="text-xs text-[#ffb800] leading-relaxed">
          Holds expire after 60 seconds. If a hold expires before you confirm,
          the checkout will fail and the item will be returned to the drop.
        </p>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between py-3 border-t border-[#2a2a42]">
        <span className="text-sm text-[#8888aa]">Total</span>
        <span className="text-xl font-bold text-[#f0f0ff]">
          {formatPrice(totalValue)}
        </span>
      </div>

      {/* Trust signal */}
      <div className="flex items-center gap-2 text-[#4a4a6a]">
        <ShieldCheck size={14} />
        <span className="text-xs">Secure mock checkout · No real payment processed</span>
      </div>

      {/* Confirm button */}
      <Button
        variant="live"
        size="lg"
        fullWidth
        onClick={handleConfirm}
        isLoading={isConfirming}
        loadingText="Processing order..."
        disabled={isConfirming}
        aria-label="Confirm and place order"
      >
        <Clock size={16} />
        Confirm order
      </Button>
    </motion.div>
  );
}
