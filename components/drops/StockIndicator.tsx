"use client";

import { motion } from "framer-motion";
import { getStockUrgency } from "@/lib/time";

type StockIndicatorProps = {
  available: number;
  total: number;
};

export function StockIndicator({ available, total }: StockIndicatorProps) {
  const urgency = getStockUrgency(available, total);
  const pct = Math.max(0, Math.min(1, available / total));

  if (!urgency) return null;

  const barColor =
    urgency === "low"
      ? "bg-[#ff4444]"
      : urgency === "medium"
      ? "bg-[#ffb800]"
      : "bg-[#00e5a0]";

  const textColor =
    urgency === "low"
      ? "text-[#ff4444]"
      : urgency === "medium"
      ? "text-[#ffb800]"
      : "text-[#8888aa]";

  const label =
    urgency === "low"
      ? `ONLY ${available} LEFT`
      : urgency === "medium"
      ? `${available} REMAINING`
      : `${available} IN STOCK`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-bold tracking-widest uppercase ${textColor}`}>
          {label}
        </span>
      </div>
      <div className="h-1 w-full bg-[#1e1e32] rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
