"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDropCountdown } from "@/lib/time";

type DropCountdownProps = {
  dropAt: number;
  onDropped?: () => void;
};

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-10 h-10 bg-[#1e1e32] rounded-lg border border-[#2a2a42] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-sm font-bold font-mono text-[#f0f0ff] tabular-nums"
          >
            {String(value).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-[9px] font-bold tracking-widest uppercase text-[#4a4a6a]">
        {label}
      </span>
    </div>
  );
}

export function DropCountdown({ dropAt, onDropped }: DropCountdownProps) {
  const [remaining, setRemaining] = useState(() => formatDropCountdown(Math.max(0, dropAt - Date.now())));
  const [dropped, setDropped] = useState(() => dropAt <= Date.now());

  useEffect(() => {
    if (dropped) {
      onDropped?.();
      return;
    }

    const tick = () => {
      const ms = dropAt - Date.now();
      if (ms <= 0) {
        setDropped(true);
        onDropped?.();
        return;
      }
      setRemaining(formatDropCountdown(ms));
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [dropAt, dropped, onDropped]);

  if (dropped) return null;

  const { hours, minutes, seconds } = remaining;

  return (
    <div className="flex items-center gap-2" role="timer" aria-label={`Drops in ${hours}h ${minutes}m ${seconds}s`}>
      {hours > 0 && (
        <>
          <CountdownUnit value={hours} label="HR" />
          <span className="text-[#4a4a6a] font-bold mb-4">:</span>
        </>
      )}
      <CountdownUnit value={minutes} label="MIN" />
      <span className="text-[#4a4a6a] font-bold mb-4">:</span>
      <CountdownUnit value={seconds} label="SEC" />
    </div>
  );
}
