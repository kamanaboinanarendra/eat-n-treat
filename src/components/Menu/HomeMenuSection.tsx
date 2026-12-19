"use client";

import React, { useMemo, useState } from "react";
import { DeveloperContactFooterBlock } from "@/components/Footer/DeveloperContactModal";
import { ProductMenuCard } from "@/components/OrderDrawer/ProductMenuCard";
import { CategoryDTO, ProductDTO } from "@/types/menu";
import { MenuPostersShowcase } from "./MenuPostersShowcase";

interface HomeMenuSectionProps {
  categories: CategoryDTO[];
  products: ProductDTO[];
}

export function HomeMenuSection({
  categories,
  products,
}: HomeMenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return products;
    return products.filter((p) => p.category.slug === activeCategory);
  }, [products, activeCategory]);

  const grouped = useMemo(() => {
    const map = new Map<string, { category: CategoryDTO; items: ProductDTO[] }>();
    for (const c of categories) {
      map.set(c.slug, { category: c, items: [] });
    }
    for (const item of filteredProducts) {
      const bucket = map.get(item.category.slug);
      if (bucket) bucket.items.push(item);
    }
    return Array.from(map.values()).filter((g) => g.items.length > 0);
  }, [categories, filteredProducts]);

  return (
    <section className="bg-transparent pb-16 pt-6 sm:py-14">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center rounded-md border border-[#FFD400]/30 bg-[#FFD400]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#FFD400]">
              Official Menu
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Eat N Treat <span className="text-[#FFD400]">Menu & Items</span>
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD]">
              View our two official menu boards first, then explore all{" "}
              {products.length} freshly prepared items and order via Swiggy or
              Zomato.
            </p>
          </div>
        </div>

        {/* 1. First show the two official Eat N Treat menu images */}
        <MenuPostersShowcase />

        {/* 2. Then show the interactive food items */}
        <div className="mt-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <h3 className="font-display text-2xl font-extrabold text-white">
              Order Menu Items
            </h3>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  activeCategory === "all"
                    ? "bg-[#FFD400] text-[#050505]"
                    : "border border-white/10 bg-[#111111] text-[#BDBDBD] hover:text-white"
                }`}
              >
                All ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    activeCategory === cat.slug
                      ? "bg-[#FFD400] text-[#050505]"
                      : "border border-white/10 bg-[#111111] text-[#BDBDBD] hover:text-white"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-10">
            {grouped.map(({ category, items }) => (
              <div key={category.slug}>
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-display text-lg font-extrabold text-[#FFD400]">
                    {category.name}
                  </h4>
                  <span className="font-mono text-xs text-[#BDBDBD]">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((product) => (
                    <ProductMenuCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <DeveloperContactFooterBlock />
      </div>
    </section>
  );
}
