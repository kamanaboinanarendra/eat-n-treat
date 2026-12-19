"use client";

import React from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { useCart } from "@/context/CartContext";
import { formatRupeesFromPaise } from "@/lib/money";
import { ProductDTO } from "@/types/menu";

interface ProductMenuCardProps {
  product: ProductDTO;
}

export function ProductMenuCard({ product }: ProductMenuCardProps) {
  const { openOrderChoice } = useCart();
  const hasVariants = product.variants.length > 0;

  return (
    <Tilt3DCard intensity={7}>
      <article
        data-testid={`menu-card-${product.slug}`}
        className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111111]/95 p-3.5 shadow-lg transition-colors hover:border-[#FFD400]/50 sm:p-4"
      >
        <div>
          <div className="flex gap-3 sm:gap-3.5">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-white/15 bg-[#050505] sm:h-22 sm:w-22">
              <Image
                src={product.image}
                alt={product.name}
                fill
                loading="lazy"
                sizes="88px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold leading-snug text-white">
                  {product.name}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    product.available
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-red-500/15 text-red-400"
                  }`}
                >
                  {product.available ? "Available" : "Sold Out"}
                </span>
              </div>

              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#BDBDBD]">
                {product.description}
              </p>

              {!hasVariants && (
                <div className="mt-2 font-mono text-lg font-extrabold text-[#FFD400]">
                  {formatRupeesFromPaise(product.basePrice)}
                </div>
              )}
            </div>
          </div>

          {hasVariants && (
            <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              {product.variants.map((variant) => (
                <div
                  key={variant.id}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-[#050505] px-2.5 py-1.5 text-xs font-semibold text-[#BDBDBD]"
                >
                  <span>{variant.variantName}</span>
                  <span className="font-mono font-bold text-[#FFD400]">
                    {formatRupeesFromPaise(variant.price)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {product.options.length > 0 && (
            <p className="mt-2 text-[11px] font-medium text-[#BDBDBD]">
              Extras:{" "}
              {product.options
                .map(
                  (o) =>
                    `${o.name} (+${formatRupeesFromPaise(o.additionalPrice)})`
                )
                .join(" • ")}
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-white/10 pt-3">
          <button
            type="button"
            disabled={!product.available}
            data-testid={`menu-order-${product.slug}`}
            onClick={openOrderChoice}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#FFD400] px-3 text-xs font-extrabold text-[#050505] transition-all hover:bg-[#FFC000] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Order Now</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>
    </Tilt3DCard>
  );
}
