"use client";

import { motion } from "framer-motion";

export function ProductSkeleton() {
  return (
    <div
      className="rounded-2xl border border-[#2a2a42] bg-[#0f0f1a] overflow-hidden"
      aria-hidden="true"
    >
      {/* Image */}
      <div className="aspect-square skeleton" />

      {/* Content */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-16 skeleton rounded" />
          <div className="h-5 w-12 skeleton rounded-full" />
        </div>
        <div className="h-5 w-3/4 skeleton rounded" />
        <div className="h-4 w-full skeleton rounded" />
        <div className="h-4 w-2/3 skeleton rounded" />
        <div className="flex items-center justify-between mt-4">
          <div className="h-6 w-16 skeleton rounded" />
          <div className="h-9 w-28 skeleton rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ProductSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.05, duration: 0.3 }}
        >
          <ProductSkeleton />
        </motion.div>
      ))}
    </div>
  );
}
