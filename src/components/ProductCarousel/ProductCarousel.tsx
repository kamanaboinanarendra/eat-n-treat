"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { CATEGORY_SUBTITLES } from "@/data/foodQuotes";
import { formatRupeesFromPaise } from "@/lib/money";
import { ProductDTO } from "@/types/menu";

interface ProductCarouselProps {
  categorySlug: string;
  products: ProductDTO[];
  selectedProductId: string;
  onSelectProduct: (product: ProductDTO) => void;
}

export function ProductCarousel({
  categorySlug,
  products,
  selectedProductId,
  onSelectProduct,
}: ProductCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const meta = CATEGORY_SUBTITLES[categorySlug] ?? {
    number: 1,
    titlePrefix: "OUR",
    titleAccent: "MENU",
    subtitle: "Freshly Prepared To Order",
  };

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const offset = direction === "left" ? -320 : 320;
    el.scrollBy({ left: offset, behavior: "smooth" });
  };

  const getDisplayPriceLabel = (product: ProductDTO) => {
    if (product.variants.length > 0) {
      const minPrice = Math.min(...product.variants.map((v) => v.price));
      return `From ${formatRupeesFromPaise(minPrice)}`;
    }
    return formatRupeesFromPaise(product.basePrice);
  };

  return (
    <div className="w-full">
      {/* Reference Image 3 Header: Numbered Yellow Badge + OUR [CATEGORY] + Subtitle */}
      <div className="mb-3 flex items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFD400] font-mono text-xs font-black text-[#050505] shadow-[0_0_16px_rgba(255,212,0,0.45)]">
            {meta.number}
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-black uppercase tracking-wide text-white sm:text-lg">
              {meta.titlePrefix}{" "}
              <span className="text-[#FFD400]">{meta.titleAccent}</span>
            </h2>
            <p className="truncate text-[11px] font-medium text-[#BDBDBD]">
              {meta.subtitle} • {products.length}{" "}
              {products.length === 1 ? "variety" : "varieties"} available
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount("left")}
            aria-label="Scroll products left"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#111111] text-[#BDBDBD] transition-colors hover:border-[#FFD400] hover:text-[#FFD400]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount("right")}
            aria-label="Scroll products right"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#111111] text-[#BDBDBD] transition-colors hover:border-[#FFD400] hover:text-[#FFD400]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Reference Image 3: Horizontal row of dark 3D vertical food cards */}
      <div
        ref={scrollerRef}
        data-horizontal-scroll="true"
        className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2 pt-1 snap-x snap-mandatory sm:gap-4"
      >
        {products.map((product) => {
          const isSelected = product.id === selectedProductId;
          return (
            <div
              key={product.id}
              className="w-34 shrink-0 snap-start sm:w-40"
            >
              <Tilt3DCard intensity={12}>
                <button
                  type="button"
                  data-testid={`carousel-product-${product.slug}`}
                  onClick={() => onSelectProduct(product)}
                  className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-300 sm:p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400] ${
                    isSelected
                      ? "border-[#FFD400]/80 bg-gradient-to-b from-[#1a1608] to-[#0b0b0b] shadow-[0_14px_34px_rgba(255,212,0,0.18)]"
                      : "border-white/10 bg-gradient-to-b from-[#141414] to-[#0a0a0a] hover:border-[#FFD400]/50"
                  }`}
                >
                  {/* Floating Circular 3D Food Image */}
                  <div className="relative mx-auto aspect-square w-20 overflow-hidden rounded-full bg-[#050505] ring-1 ring-white/10 sm:w-28">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="112px"
                      className="object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    {!product.available && (
                      <span className="absolute inset-x-0 bottom-0 bg-red-600/90 py-0.5 text-center text-[9px] font-bold uppercase text-white">
                        Sold Out
                      </span>
                    )}
                  </div>

                  {/* Product Name + Highlighted Availability & Price */}
                  <div className="mt-3">
                    <div
                      className={`line-clamp-2 text-xs font-bold leading-snug transition-colors sm:text-[13px] ${
                        isSelected
                          ? "text-[#FFD400]"
                          : "text-white group-hover:text-[#FFD400]"
                      }`}
                    >
                      {product.name}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-1">
                      <span className="font-mono text-xs font-extrabold text-[#FFD400] sm:text-sm">
                        {getDisplayPriceLabel(product)}
                      </span>
                      {product.available && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Fresh
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Yellow Active Bottom Accent Bar (matching Reference Image 3) */}
                  <span
                    aria-hidden="true"
                    className={`mt-2 block h-0.5 w-full rounded-full transition-all duration-300 ${
                      isSelected
                        ? "bg-[#FFD400] shadow-[0_0_12px_#FFD400]"
                        : "bg-transparent group-hover:bg-[#FFD400]/40"
                    }`}
                  />
                </button>
              </Tilt3DCard>
            </div>
          );
        })}
      </div>
    </div>
  );
}
