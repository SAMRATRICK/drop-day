"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Zap, ArrowDown } from "lucide-react";
import { useDropStore } from "@/stores/dropStore";

export function Hero() {
  const products = useDropStore((s) => s.products);
  const [tick, setTick] = useState(0);

  const liveProducts = products.filter((p) => p.status === "live");
  const upcomingProducts = products.filter((p) => p.status === "upcoming");
  const isLive = liveProducts.length > 0;

  // Tick for subtle animation
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      className="relative overflow-hidden border-b border-[#2a2a42]"
      aria-label="Drop Day hero"
    >
      {/* Background treatment */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {/* Gradient orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-[#6c63ff] opacity-[0.04] blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-[#00e5a0] opacity-[0.03] blur-[80px]" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `
              linear-gradient(#6c63ff 1px, transparent 1px),
              linear-gradient(90deg, #6c63ff 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-2 mb-4"
          >
            {isLive ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00e5a010] border border-[#00e5a030]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00e5a0] live-dot" />
                <span className="text-xs font-black tracking-[0.2em] uppercase text-[#00e5a0]">
                  The Drop is Live
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#6c63ff10] border border-[#6c63ff30]">
                <Zap size={10} className="text-[#6c63ff]" />
                <span className="text-xs font-black tracking-[0.2em] uppercase text-[#6c63ff]">
                  Coming Soon
                </span>
              </div>
            )}
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] text-[#f0f0ff] mb-4"
          >
            LIMITED STOCK.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6c63ff] to-[#a78bfa]">
              ZERO SECOND
            </span>
            <br />
            CHANCES.
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="text-base text-[#8888aa] leading-relaxed mb-6 max-w-md"
          >
            Flash-sale drops for limited-edition releases. Add to hold, confirm
            fast. Holds expire in 60 seconds — no exceptions.
          </motion.p>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="flex items-center gap-6"
          >
            {isLive && (
              <div>
                <p className="text-2xl font-black text-[#f0f0ff]">{liveProducts.length}</p>
                <p className="text-[11px] font-medium tracking-widest uppercase text-[#4a4a6a]">
                  Live now
                </p>
              </div>
            )}
            {upcomingProducts.length > 0 && (
              <div>
                <p className="text-2xl font-black text-[#f0f0ff]">{upcomingProducts.length}</p>
                <p className="text-[11px] font-medium tracking-widest uppercase text-[#4a4a6a]">
                  Dropping soon
                </p>
              </div>
            )}
            <div>
              <p className="text-2xl font-black text-[#f0f0ff]">60s</p>
              <p className="text-[11px] font-medium tracking-widest uppercase text-[#4a4a6a]">
                Hold window
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll hint */}
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-4 right-6 text-[#2a2a42]"
        aria-hidden="true"
      >
        <ArrowDown size={16} />
      </motion.div>
    </section>
  );
}
