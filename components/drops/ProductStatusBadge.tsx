"use client";

import type { ProductStatus } from "@/types/product";

type ProductStatusBadgeProps = {
  status: ProductStatus;
  size?: "sm" | "md";
};

export function ProductStatusBadge({ status, size = "md" }: ProductStatusBadgeProps) {
  const sizeClass = size === "sm" ? "text-[10px] px-2 py-0.5 gap-1" : "text-xs px-2.5 py-1 gap-1.5";

  if (status === "live") {
    return (
      <span
        className={`inline-flex items-center rounded-full font-bold tracking-widest uppercase ${sizeClass} bg-[#00e5a020] text-[#00e5a0] border border-[#00e5a040]`}
        aria-label="Live drop"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#00e5a0] live-dot" aria-hidden="true" />
        LIVE
      </span>
    );
  }

  if (status === "upcoming") {
    return (
      <span
        className={`inline-flex items-center rounded-full font-bold tracking-widest uppercase ${sizeClass} bg-[#a78bfa20] text-[#a78bfa] border border-[#a78bfa40]`}
        aria-label="Upcoming drop"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#a78bfa]" aria-hidden="true" />
        SOON
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full font-bold tracking-widest uppercase ${sizeClass} bg-[#4a4a6a20] text-[#4a4a6a] border border-[#4a4a6a40]`}
      aria-label="Sold out"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#4a4a6a]" aria-hidden="true" />
      SOLD OUT
    </span>
  );
}
