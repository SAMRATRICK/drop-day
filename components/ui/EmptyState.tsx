"use client";

import { PackageOpen } from "lucide-react";
import { motion } from "framer-motion";

type EmptyStateProps = {
  title?: string;
  description?: string;
};

export function EmptyState({
  title = "No drops today",
  description = "Check back soon — the next drop is coming.",
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-24 px-6 text-center"
    >
      <div className="w-20 h-20 rounded-2xl bg-[#161626] border border-[#2a2a42] flex items-center justify-center mb-6">
        <PackageOpen size={32} className="text-[#4a4a6a]" />
      </div>
      <h3 className="text-xl font-semibold text-[#f0f0ff] mb-2">{title}</h3>
      <p className="text-sm text-[#8888aa] max-w-xs">{description}</p>
    </motion.div>
  );
}
