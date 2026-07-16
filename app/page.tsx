"use client";

import { useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/layout/Hero";
import { DropGrid } from "@/components/drops/DropGrid";
import { HoldsDrawer } from "@/components/holds/HoldsDrawer";
import { CheckoutModal } from "@/components/checkout/CheckoutModal";
import { ToastContainer } from "@/components/ui/Toast";
import { useCrossTabSync } from "@/hooks/useCrossTabSync";

export default function Home() {
  useCrossTabSync();

  return (
    <div className="min-h-screen bg-[#080810]">
      <Header />

      <main id="main-content">
        <Hero />

        <section
          className="max-w-7xl mx-auto px-4 sm:px-6 py-10"
          aria-label="Product drops"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-black tracking-[0.2em] uppercase text-[#4a4a6a]">
                This Week's Drops
              </h2>
            </div>
          </div>
          <DropGrid />
        </section>
      </main>

      {/* Overlays */}
      <HoldsDrawer />
      <CheckoutModal />
      <ToastContainer />
    </div>
  );
}
