"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getRemainingMs, formatCountdown, getUrgencyLevel } from "@/lib/time";
import { useHoldStore } from "@/stores/holdStore";
import { useUiStore } from "@/stores/uiStore";

type HoldTimerProps = {
  holdId: string;
  productName: string;
  expiresAt: number; // API-provided timestamp — source of truth
};

export function HoldTimer({ holdId, productName, expiresAt }: HoldTimerProps) {
  const [remaining, setRemaining] = useState(() => getRemainingMs(expiresAt));
  const expireHold = useHoldStore((s) => s.expireHold);
  const addToast = useUiStore((s) => s.addToast);
  const hasExpired = useRef(false);

  useEffect(() => {
    hasExpired.current = false;

    const tick = () => {
      const ms = getRemainingMs(expiresAt);
      setRemaining(ms);

      if (ms <= 0 && !hasExpired.current) {
        hasExpired.current = true;
        expireHold(holdId);
        addToast(
          `Your hold on "${productName}" expired. The item was released back into the drop.`,
          "warning",
          6000
        );
      }
    };

    tick();
    const id = setInterval(tick, 250); // 250ms for smooth countdown
    return () => clearInterval(id);
  }, [expiresAt, holdId, productName, expireHold, addToast]);

  const urgency = getUrgencyLevel(remaining);
  const displayTime = formatCountdown(remaining);

  const color =
    urgency === "critical"
      ? "text-[#ff4444]"
      : urgency === "warning"
      ? "text-[#ffb800]"
      : "text-[#00e5a0]";

  const bg =
    urgency === "critical"
      ? "bg-[#ff444415] border-[#ff444430]"
      : urgency === "warning"
      ? "bg-[#ffb80015] border-[#ffb80030]"
      : "bg-[#00e5a010] border-[#00e5a020]";

  return (
    <div
      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border ${bg} transition-colors duration-500`}
      role="timer"
      aria-label={`Hold expires in ${displayTime}`}
      aria-live={urgency !== "normal" ? "polite" : undefined}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={urgency}
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.9 }}
          className={`text-xs font-bold tabular-nums font-mono ${color}`}
        >
          {displayTime}
        </motion.span>
      </AnimatePresence>
      {urgency === "critical" && (
        <motion.span
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 0.6, repeat: Infinity }}
          className="w-1.5 h-1.5 rounded-full bg-[#ff4444]"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
