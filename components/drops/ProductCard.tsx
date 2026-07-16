"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingBag, Clock, CheckCircle } from "lucide-react";
import type { Product } from "@/types/product";
import {
  useHoldStore,
} from "@/stores/holdStore";
import { useUiStore } from "@/stores/uiStore";
import { useDropStore } from "@/stores/dropStore";
import { ProductStatusBadge } from "./ProductStatusBadge";
import { StockIndicator } from "./StockIndicator";
import { DropCountdown } from "./DropCountdown";
import { HypeMeter } from "./HypeMeter";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";

type ProductCardProps = {
  product: Product;
  index: number;
};

export function ProductCard({ product, index }: ProductCardProps) {
  const addHold = useHoldStore((s) => s.addHold);
  const pendingActions = useHoldStore((s) => s.pendingActions);
  const isAdding = pendingActions.some(
    (a) => a.type === "adding" && a.productId === product.id
  );
  const addToast = useUiStore((s) => s.addToast);
  const openCart = useUiStore((s) => s.openCart);
  const promoteUpcoming = useDropStore((s) => s.promoteUpcomingProducts);

  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isLive = product.status === "live";
  const isUpcoming = product.status === "upcoming";
  const isSoldOut = product.status === "sold_out";

  const handleAddToHold = useCallback(async () => {
    if (!isLive || isAdding || justAdded) return;
    const result = await addHold(product.id, 1);
    if (result.ok) {
      setJustAdded(true);
      addToast(`Hold placed on ${product.name}. You have 60 seconds.`, "success");
      openCart();
      setTimeout(() => setJustAdded(false), 2000);
    } else {
      addToast(result.error ?? "Failed to place hold.", "error");
    }
  }, [isLive, isAdding, justAdded, addHold, product.id, product.name, addToast, openCart]);

  const borderColor = isLive
    ? "border-[#2a2a42] hover:border-[#6c63ff40]"
    : isSoldOut
    ? "border-[#1e1e30]"
    : "border-[#2a2a42] hover:border-[#a78bfa40]";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
      className={[
        "group relative rounded-2xl border overflow-hidden transition-all duration-300",
        "flex flex-col h-full",
        isSoldOut ? "bg-[#0c0c18]" : "bg-[#0f0f1a]",
        borderColor,
        isLive ? "hover:shadow-[0_8px_40px_#6c63ff15]" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={`${product.name} — ${product.status}`}
    >
      {/* Image — fixed square, never grows */}
      <div className="relative aspect-square overflow-hidden bg-[#161626] shrink-0">
        {!imgError ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className={[
              "object-cover transition-transform duration-500",
              isLive ? "group-hover:scale-105" : "",
              isSoldOut ? "grayscale opacity-40" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onError={() => setImgError(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={48} className="text-[#2a2a42]" />
          </div>
        )}

        {/* Status badge */}
        <div className="absolute top-3 left-3">
          <ProductStatusBadge status={product.status} />
        </div>

        {/* Category badge */}
        <div className="absolute top-3 right-3">
          <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-1 rounded-md bg-[#080810bb] text-[#8888aa] backdrop-blur-sm">
            {product.category}
          </span>
        </div>

        {/* Sold-out overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="px-4 py-1.5 rounded-full border border-[#4a4a6a50] bg-[#08081088] backdrop-blur-sm">
              <span className="text-[10px] font-black tracking-[0.3em] uppercase text-[#4a4a6a]">
                SOLD OUT
              </span>
            </div>
          </div>
        )}

        {/* Live gradient fade */}
        {isLive && (
          <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-[#0f0f1a] to-transparent pointer-events-none" />
        )}
      </div>

      {/* Body — flex-col so the CTA is always pinned to the bottom */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Hype meter */}
        <HypeMeter watcherCount={product.watcherCount} />

        {/* Name & price */}
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`font-semibold leading-tight ${
              isSoldOut ? "text-[#4a4a6a]" : "text-[#f0f0ff]"
            }`}
          >
            {product.name}
          </h3>
          <span
            className={`text-sm font-bold tabular-nums shrink-0 ${
              isSoldOut ? "text-[#4a4a6a]" : "text-[#f0f0ff]"
            }`}
          >
            {formatPrice(product.price)}
          </span>
        </div>

        {/* Description — clamped to 2 lines, fixed min-height aligns rows */}
        <p className="text-xs text-[#8888aa] leading-relaxed line-clamp-2 min-h-[2.5rem]">
          {product.description}
        </p>

        {/* Status zone — fixed min-height keeps all cards in sync */}
        <div className="min-h-[2.75rem] flex flex-col justify-center">
          {isLive && (
            <StockIndicator
              available={product.availableStock}
              total={product.totalStock}
            />
          )}
          {isUpcoming && (
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-[#a78bfa] mb-2">
                DROPS IN
              </p>
              <DropCountdown dropAt={product.dropAt} onDropped={promoteUpcoming} />
            </div>
          )}
          {isSoldOut && (
            <p className="text-[10px] text-[#3a3a58] tracking-wide">
              This drop has ended — check back for restocks.
            </p>
          )}
        </div>

        {/* CTA — mt-auto pins it flush to the card bottom regardless of content above */}
        <div className="mt-auto pt-1">
          {isLive && (
            <Button
              variant={justAdded ? "secondary" : "live"}
              size="md"
              fullWidth
              onClick={handleAddToHold}
              isLoading={isAdding}
              loadingText="Placing hold..."
              disabled={isAdding}
              aria-label={`Add ${product.name} to hold`}
            >
              {justAdded ? (
                <>
                  <CheckCircle size={14} />
                  Hold placed
                </>
              ) : (
                <>
                  <Clock size={14} />
                  Add to hold
                </>
              )}
            </Button>
          )}

          {isUpcoming && (
            <Button
              variant="secondary"
              size="md"
              fullWidth
              disabled
              aria-label={`${product.name} not yet available`}
            >
              <Clock size={14} />
              Not yet live
            </Button>
          )}

          {isSoldOut && (
            <div className="flex items-center justify-center h-10 rounded-lg bg-[#161626] border border-[#1e1e30]">
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#3a3a58]">
                Sold out
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
