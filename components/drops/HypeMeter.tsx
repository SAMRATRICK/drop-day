"use client";

import { Eye, TrendingUp, Flame } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { getHypeLabel, getHypeIntensity } from "@/lib/simulation";
import { motion, AnimatePresence } from "framer-motion";

type HypeMeterProps = {
  watcherCount: number;
};

export function HypeMeter({ watcherCount }: HypeMeterProps) {
  const label = getHypeLabel(watcherCount);
  const intensity = getHypeIntensity(watcherCount);

  const eyeColor =
    intensity === "extreme"
      ? "text-[#ff4444]"
      : intensity === "high"
      ? "text-[#ffb800]"
      : intensity === "medium"
      ? "text-[#00e5a0]"
      : "text-[#4a4a6a]";

  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1 ${eyeColor}`}>
        {intensity === "extreme" ? (
          <Flame size={12} />
        ) : intensity === "high" ? (
          <TrendingUp size={12} />
        ) : (
          <Eye size={12} />
        )}
        <span className="text-[11px] font-medium tabular-nums">
          {formatNumber(watcherCount)}
        </span>
      </div>
      <AnimatePresence mode="wait">
        {label && (
          <motion.span
            key={label}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 4 }}
            className={`text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded ${
              intensity === "extreme"
                ? "bg-[#ff444420] text-[#ff4444]"
                : intensity === "high"
                ? "bg-[#ffb80020] text-[#ffb800]"
                : "bg-[#00e5a010] text-[#00e5a0]"
            }`}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
