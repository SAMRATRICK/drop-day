"use client";

import Image from "next/image";
import { useState } from "react";
import { X } from "lucide-react";
import { motion } from "framer-motion";
import type { Hold } from "@/types/hold";
import { useHoldStore } from "@/stores/holdStore";
import { useUiStore } from "@/stores/uiStore";
import { HoldTimer } from "./HoldTimer";
import { formatPrice } from "@/lib/format";

type HoldItemProps = {
  hold: Hold;
};

export function HoldItem({ hold }: HoldItemProps) {
  const releaseHold = useHoldStore((s) => s.releaseHold);
  const pendingActions = useHoldStore((s) => s.pendingActions);
  const isReleasing = pendingActions.some(
    (a) => a.type === "releasing" && a.holdId === hold.id
  );
  const addToast = useUiStore((s) => s.addToast);
  const [imgError, setImgError] = useState(false);

  const handleRelease = async () => {
    const result = await releaseHold(hold.id);
    if (result.ok) {
      addToast(`Released hold on "${hold.productName}".`, "info");
    } else {
      addToast(result.error ?? "Failed to release hold.", "error");
    }
  };

  const isExpired = hold.status === "expired";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: isExpired ? 0.4 : 1, x: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.25 }}
      className={[
        "flex gap-3 p-3 rounded-xl border transition-all",
        isExpired
          ? "bg-[#ff444408] border-[#ff444420]"
          : "bg-[#161626] border-[#2a2a42]",
      ].join(" ")}
    >
      {/* Image */}
      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-[#1e1e32] shrink-0">
        {!imgError ? (
          <Image
            src={hold.productImage}
            alt={hold.productName}
            fill
            className="object-cover"
            onError={() => setImgError(true)}
            sizes="64px"
          />
        ) : (
          <div className="w-full h-full bg-[#2a2a42]" />
        )}
        {isExpired && (
          <div className="absolute inset-0 bg-[#080810aa] flex items-center justify-center">
            <span className="text-[8px] font-black tracking-widest text-[#ff4444] uppercase">
              EXPIRED
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-[#f0f0ff] leading-tight truncate">
            {hold.productName}
          </p>
          {!isExpired && (
            <button
              onClick={handleRelease}
              disabled={isReleasing}
              aria-label={`Release hold on ${hold.productName}`}
              className={[
                "shrink-0 w-6 h-6 rounded-md flex items-center justify-center",
                "text-[#4a4a6a] hover:text-[#ff4444] hover:bg-[#ff444410]",
                "transition-colors cursor-pointer",
                isReleasing ? "opacity-50 pointer-events-none" : "",
              ].join(" ")}
            >
              {isReleasing ? (
                <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <X size={12} />
              )}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-[#8888aa]">
            Qty: {hold.quantity} ·{" "}
            <span className="font-semibold text-[#f0f0ff]">
              {formatPrice(hold.productPrice * hold.quantity)}
            </span>
          </span>
        </div>

        {!isExpired && (
          <HoldTimer
            holdId={hold.id}
            productName={hold.productName}
            expiresAt={hold.expiresAt}
          />
        )}

        {isExpired && (
          <p className="text-[10px] text-[#ff4444] font-medium">
            Hold expired — returned to drop
          </p>
        )}
      </div>
    </motion.div>
  );
}
