"use client";

import React from "react";
import Image from "next/image";
import { CATEGORY_SUBTITLES } from "@/data/foodQuotes";
import { formatRupeesFromPaise } from "@/lib/money";
import { ProductDTO } from "@/types/menu";

interface ProductInfoPanelProps {
  categorySlug: string;
  products: ProductDTO[];
  selectedProduct: ProductDTO;
  onSelectProduct: (product: ProductDTO) => void;
}

/**
 * Open right-side interactive category items list on the Home screen.
 * No enclosed box, no quantity controls, no cart — highlights all available
 * food items in the selected category so visitors can explore and switch the
 * 3D centerpiece effortlessly before ordering via Swiggy or Zomato.
 */
export function ProductInfoPanel({
  categorySlug,
  products,
  selectedProduct,
  onSelectProduct,
}: ProductInfoPanelProps) {
  const categoryMeta = CATEGORY_SUBTITLES[categorySlug] ?? {
    number: 1,
    titlePrefix: "OUR",
    titleAccent: selectedProduct.category.name.toUpperCase(),
    subtitle: "Freshly Made To Order",
  };

  const hasPizzaExtras = products.some((p) => p.options.length > 0);
  const availableCount = products.filter((p) => p.available).length;

  return (
    <div
      data-testid="right-category-items-panel"
      className="flex flex-col justify-between bg-transparent py-1"
    >
      <div>
        {/* Category Header & Active Dish Spotlight */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FFD400] font-mono text-xs font-black text-[#050505] shadow-[0_0_12px_rgba(255,212,0,0.4)]">
              {categoryMeta.number}
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFD400]">
              {categoryMeta.titlePrefix} {categoryMeta.titleAccent}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            {availableCount} Available Now
          </span>
        </div>

        <h1
          data-testid="hero-product-title"
          className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
        >
          {selectedProduct.name}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#BDBDBD] sm:text-sm">
          {selectedProduct.description}
        </p>

        {/* Open List of Highlighted Available Varieties in the Selected Category */}
        <div
          data-testid="right-category-options-list"
          className="mt-3.5 space-y-1.5"
        >
          {products.map((item) => {
            const isActive = item.id === selectedProduct.id;
            const hasVariants = item.variants.length > 0;

            return (
              <button
                key={item.id}
                type="button"
                data-testid={`right-item-${item.slug}`}
                onClick={() => onSelectProduct(item)}
                className={`group flex w-full flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 rounded-xl px-2.5 py-2 text-left transition-all sm:flex-nowrap sm:gap-3 sm:px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400] ${
                  isActive
                    ? "bg-gradient-to-r from-[#FFD400]/20 via-[#FFD400]/10 to-transparent ring-1 ring-[#FFD400]/65 shadow-[0_0_24px_rgba(255,212,0,0.16)]"
                    : item.available
                      ? "bg-white/[0.03] hover:bg-[#FFD400]/10 hover:ring-1 hover:ring-[#FFD400]/40"
                      : "opacity-45"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                  <div
                    className={`relative h-9 w-9 shrink-0 overflow-hidden rounded-full border transition-all sm:h-10 sm:w-10 ${
                      isActive
                        ? "border-[#FFD400] ring-2 ring-[#FFD400]/35 shadow-[0_0_14px_rgba(255,212,0,0.45)]"
                        : "border-white/20 group-hover:border-[#FFD400]/70"
                    }`}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <span
                        className={`truncate text-xs font-bold transition-colors sm:text-sm ${
                          isActive
                            ? "text-[#FFD400]"
                            : "text-white group-hover:text-[#FFD400]"
                        }`}
                      >
                        {item.name}
                      </span>
                      {item.available ? (
                        <span className="inline-block shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                          Available
                        </span>
                      ) : (
                        <span className="inline-block shrink-0 rounded-full bg-red-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-300">
                          Sold Out
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Accurate Price(s) */}
                <div className="shrink-0 text-right font-mono">
                  {hasVariants ? (
                    <div className="flex items-center gap-1 text-[11px] font-extrabold sm:gap-1.5 sm:text-xs">
                      {item.variants.map((v) => (
                        <span
                          key={v.id}
                          className={`rounded-md px-1.5 py-0.5 sm:px-2 ${
                            isActive
                              ? "bg-[#FFD400] text-[#050505]"
                              : "bg-[#FFD400]/15 text-[#FFD400]"
                          }`}
                        >
                          {v.variantName.replace(" Inches", '"')}{" "}
                          {formatRupeesFromPaise(v.price)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span
                      data-testid={
                        isActive ? "hero-product-price" : undefined
                      }
                      className={`text-sm font-extrabold sm:text-base ${
                        isActive ? "text-[#FFD400]" : "text-[#FFD400]/90"
                      }`}
                    >
                      {formatRupeesFromPaise(item.basePrice)}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {hasPizzaExtras && (
          <p className="mt-3 text-xs font-semibold text-[#FFD400]">
            Add-ons: Extra Cheese ₹10 • 6&quot; Pizza Parcel Charge ₹10
          </p>
        )}
      </div>
    </div>
  );
}
