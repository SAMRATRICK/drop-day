"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Zap } from "lucide-react";
import { useUiStore } from "@/stores/uiStore";
import {
  useHoldStore,
  selectTotalHeldQuantity,
} from "@/stores/holdStore";
import { useDropStore } from "@/stores/dropStore";

export function Header() {
  const toggleCart = useUiStore((s) => s.toggleCart);
  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const totalQty = useHoldStore(selectTotalHeldQuantity);
  const liveCount = useDropStore((s) => s.products.filter((p) => p.status === "live").length);
  const isLive = liveCount > 0;

  return (
    <header
      className="sticky top-0 z-30 border-b border-[#2a2a42] bg-[#080810ee] backdrop-blur-xl"
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#6c63ff] flex items-center justify-center shadow-[0_0_12px_#6c63ff60]">
            <Zap size={14} className="text-white" fill="white" />
          </div>
          <span className="font-black text-lg tracking-tight text-[#f0f0ff]">
            DROP<span className="text-[#6c63ff]">DAY</span>
          </span>
        </div>

        {/* Live indicator */}
        <div className="hidden sm:flex items-center gap-2">
          {isLive ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00e5a010] border border-[#00e5a030]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#00e5a0] live-dot" aria-hidden="true" />
              <span className="text-xs font-bold tracking-widest uppercase text-[#00e5a0]">
                {liveCount} drop{liveCount !== 1 ? "s" : ""} live
              </span>
            </motion.div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1e1e32] border border-[#2a2a42]">
              <span className="text-xs font-medium text-[#4a4a6a]">No active drops</span>
            </div>
          )}
        </div>

        {/* Cart button */}
        <motion.button
          onClick={toggleCart}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label={`Open holds panel${totalQty > 0 ? `, ${totalQty} items` : ""}`}
          aria-expanded={isCartOpen}
          className={[
            "relative flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-200 cursor-pointer",
            totalQty > 0
              ? "bg-[#6c63ff20] border-[#6c63ff50] text-[#8b85ff] hover:bg-[#6c63ff30]"
              : "bg-[#161626] border-[#2a2a42] text-[#8888aa] hover:text-[#f0f0ff] hover:border-[#3d3d60]",
          ].join(" ")}
        >
          <ShoppingBag size={16} />
          <span className="hidden sm:inline text-xs font-medium">Holds</span>
          <AnimatePresence mode="popLayout">
            {totalQty > 0 && (
              <motion.span
                key={totalQty}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", damping: 15, stiffness: 400 }}
                className="inline-flex items-center justify-center w-5 h-5 text-[10px] font-black text-white bg-[#6c63ff] rounded-full"
                aria-label={`${totalQty} items in holds`}
              >
                {totalQty}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </header>
  );
}
