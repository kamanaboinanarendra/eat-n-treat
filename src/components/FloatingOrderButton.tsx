"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { ExternalLink, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function FloatingOrderButton() {
  const pathname = usePathname();
  const { openOrderChoice } = useCart();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="fixed bottom-14 right-3 z-40 sm:bottom-14 sm:right-7">
      <div className="relative">
        {/* Soft pulsing glow halo highlighting the whole site */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full bg-[#FFD400]/35 blur-md animate-pulse"
        />
        <button
          type="button"
          onClick={openOrderChoice}
          data-testid="floating-order-now"
          aria-label="Order Now via Swiggy, Zomato or WhatsApp"
          className="relative group inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-white/30 bg-[#FFD400] px-4 font-display text-xs font-black uppercase tracking-wider text-[#050505] shadow-[0_0_32px_rgba(255,212,0,0.65)] transition-all duration-200 hover:scale-105 hover:bg-[#FFC000] hover:shadow-[0_0_48px_rgba(255,212,0,0.85)] active:scale-95 sm:h-13 sm:gap-2.5 sm:px-6 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Sparkles className="h-3.5 w-3.5 transition-transform group-hover:rotate-12 sm:h-4.5 sm:w-4.5" />
          <span>Order Now</span>
          <ExternalLink className="h-3 w-3 opacity-80 sm:h-3.5 sm:w-3.5" />
        </button>
      </div>
    </div>
  );
}
