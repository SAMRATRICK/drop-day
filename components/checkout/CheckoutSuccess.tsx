"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Package } from "lucide-react";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";

// Confetti particle
function ConfettiParticle({ index }: { index: number }) {
  const colors = ["#6c63ff", "#00e5a0", "#ffb800", "#ff6b9d", "#a78bfa"];
  const color = colors[index % colors.length];
  const x = Math.random() * 100;
  const delay = Math.random() * 0.5;
  const duration = 1.5 + Math.random() * 1;

  return (
    <motion.div
      className="absolute w-2 h-2 rounded-sm"
      style={{ left: `${x}%`, top: 0, backgroundColor: color }}
      initial={{ y: -20, opacity: 1, rotate: 0, scale: 1 }}
      animate={{
        y: 200,
        opacity: 0,
        rotate: Math.random() * 360,
        scale: 0.5,
      }}
      transition={{ duration, delay, ease: "easeIn" }}
    />
  );
}

export function CheckoutSuccess() {
  const { order, reset } = useCheckoutStore();
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  if (!order) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="px-6 py-6 space-y-6"
    >
      {/* Confetti */}
      <div className="relative h-0 overflow-visible pointer-events-none" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, i) => (
          <ConfettiParticle key={i} index={i} />
        ))}
      </div>

      {/* Success icon */}
      <div className="flex flex-col items-center gap-3 py-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 15, stiffness: 300 }}
          className="w-16 h-16 rounded-full bg-[#00e5a020] border border-[#00e5a040] flex items-center justify-center"
        >
          <CheckCircle2 size={32} className="text-[#00e5a0]" />
        </motion.div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-[#f0f0ff]">You secured the drop</h3>
          <p className="text-xs text-[#8888aa] mt-1">
            Order{" "}
            <span className="font-mono text-[#6c63ff]">{order.id}</span>
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-widest uppercase text-[#8888aa]">
          Items secured
        </p>
        {order.items.map((item) => (
          <div
            key={item.holdId}
            className="flex items-center gap-3 p-3 rounded-xl bg-[#161626] border border-[#2a2a42]"
          >
            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#1e1e32] shrink-0">
              {!imgErrors[item.holdId] ? (
                <Image
                  src={item.productImage}
                  alt={item.productName}
                  fill
                  className="object-cover"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, [item.holdId]: true }))
                  }
                  sizes="48px"
                />
              ) : (
                <div className="w-full h-full bg-[#2a2a42]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#f0f0ff] truncate">
                {item.productName}
              </p>
              <p className="text-xs text-[#8888aa]">
                Qty {item.quantity} · {formatPrice(item.price * item.quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="flex items-center justify-between py-3 border-t border-[#2a2a42]">
        <span className="text-sm text-[#8888aa]">Total charged</span>
        <span className="text-xl font-bold text-[#00e5a0]">
          {formatPrice(order.total)}
        </span>
      </div>

      <Button variant="secondary" size="lg" fullWidth onClick={reset}>
        <Package size={16} />
        Back to drops
      </Button>
    </motion.div>
  );
}
