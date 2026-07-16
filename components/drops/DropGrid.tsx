"use client";

import { useEffect, useRef } from "react";
import { useDropStore } from "@/stores/dropStore";
import { useUiStore } from "@/stores/uiStore";
import { subscribeToInventoryUpdates, subscribeToWatcherUpdates } from "@/services/dropApi";
import { ProductCard } from "./ProductCard";
import { ProductSkeletonGrid } from "./ProductSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

export function DropGrid() {
  const products = useDropStore((s) => s.products);
  const loadingState = useDropStore((s) => s.loadingState);
  const error = useDropStore((s) => s.error);
  const fetchProducts = useDropStore((s) => s.fetchProducts);
  const addToast = useUiStore((s) => s.addToast);
  const updateProductStock = useDropStore((s) => s.updateProductStock);
  const updateProductWatchers = useDropStore((s) => s.updateProductWatchers);
  const promoteUpcomingProducts = useDropStore((s) => s.promoteUpcomingProducts);

  const unsubInventoryRef = useRef<(() => void) | null>(null);
  const unsubWatchersRef = useRef<(() => void) | null>(null);
  const promoteIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Subscribe to inventory updates after products load
  useEffect(() => {
    if (loadingState !== "success") return;

    unsubInventoryRef.current = subscribeToInventoryUpdates((productId, stock) => {
      updateProductStock(productId, stock);
    });

    unsubWatchersRef.current = subscribeToWatcherUpdates((productId, count) => {
      updateProductWatchers(productId, count);
    });

    // Check for upcoming → live transitions every second
    promoteIntervalRef.current = setInterval(() => {
      promoteUpcomingProducts();
    }, 1000);

    return () => {
      unsubInventoryRef.current?.();
      unsubWatchersRef.current?.();
      if (promoteIntervalRef.current) clearInterval(promoteIntervalRef.current);
    };
  }, [loadingState, updateProductStock, updateProductWatchers, promoteUpcomingProducts]);

  if (loadingState === "loading" || loadingState === "idle") {
    return <ProductSkeletonGrid />;
  }

  if (loadingState === "error") {
    return (
      <ErrorState
        title="Drop data unavailable"
        description={error ?? "We couldn't load the drops. Check your connection and try again."}
        onRetry={fetchProducts}
      />
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title="No drops scheduled"
        description="Nothing is live right now. Come back soon — drops are announced on our socials first."
      />
    );
  }

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch"
      role="list"
      aria-label="Available drops"
    >
      {products.map((product, index) => (
        <div key={product.id} role="listitem">
          <ProductCard product={product} index={index} />
        </div>
      ))}
    </div>
  );
}
