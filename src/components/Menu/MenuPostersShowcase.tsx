"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";

const MENU_POSTERS = [
  {
    src: "/images/menu/menu-poster-1.webp",
    title: "Eat N Treat Menu List — Burgers, Sandwiches, French Fries & Momos",
    alt: "Official Eat N Treat Menu Poster 1 featuring Burgers, Sandwiches, French Fries, and Momos",
  },
  {
    src: "/images/menu/menu-poster-2.webp",
    title: "Eat N Treat Menu List — Brownies, Chicken Rolls, Frozen Items & Pizzas",
    alt: "Official Eat N Treat Menu Poster 2 featuring Brownies, Chicken Rolls, Frozen Items, and Pizzas",
  },
];

export function MenuPostersShowcase({ compact = false }: { compact?: boolean }) {
  const [zoomedPoster, setZoomedPoster] = useState<(typeof MENU_POSTERS)[number] | null>(
    null
  );

  return (
    <div data-testid="menu-posters-showcase" className="w-full">
      <div
        className={`grid gap-5 ${
          compact ? "grid-cols-2 gap-3" : "grid-cols-1 md:grid-cols-2"
        }`}
      >
        {MENU_POSTERS.map((poster, index) => (
          <button
            key={poster.src}
            type="button"
            onClick={() => setZoomedPoster(poster)}
            aria-label={`Zoom ${poster.title}`}
            data-testid={`menu-poster-card-${index + 1}`}
            className="group relative overflow-hidden rounded-2xl border border-[#FFD400]/30 bg-[#0B0B0B] text-left shadow-[0_18px_45px_rgba(0,0,0,0.65)] transition-all hover:border-[#FFD400] hover:shadow-[0_0_30px_rgba(255,212,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400]"
          >
            <div
              className={`relative w-full ${
                compact ? "aspect-[3/4]" : "aspect-[722/1080]"
              }`}
            >
              <Image
                src={poster.src}
                alt={poster.alt}
                fill
                sizes={compact ? "(max-width: 768px) 45vw, 320px" : "(max-width: 768px) 95vw, 560px"}
                className="object-contain bg-[#050505] transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-[#111111] px-4 py-2.5">
              <span className="truncate text-xs font-bold text-white">
                Menu Card {index + 1}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFD400]">
                <Maximize2 className="h-3.5 w-3.5" />
                <span>View Full</span>
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {zoomedPoster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedPoster.title}
          onClick={() => setZoomedPoster(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-[#FFD400]/50 bg-[#050505] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="truncate text-sm font-bold text-[#FFD400]">
                {zoomedPoster.title}
              </span>
              <button
                type="button"
                onClick={() => setZoomedPoster(null)}
                aria-label="Close menu poster preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#111111] text-white hover:border-[#FFD400]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative h-[78vh] w-full bg-[#050505]">
              <Image
                src={zoomedPoster.src}
                alt={zoomedPoster.alt}
                fill
                sizes="(max-width: 768px) 95vw, 672px"
                className="object-contain p-2"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
