"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { MenuPostersShowcase } from "@/components/Menu/MenuPostersShowcase";
import { ProductMenuCard } from "@/components/OrderDrawer/ProductMenuCard";
import { useCart } from "@/context/CartContext";
import { CategoryDTO, ProductDTO } from "@/types/menu";

interface FullMenuPageClientProps {
  categories: CategoryDTO[];
  products: ProductDTO[];
}

export function FullMenuPageClient({
  categories,
  products,
}: FullMenuPageClientProps) {
  const { openOrderChoice } = useCart();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch =
        activeCategory === "all" || p.category.slug === activeCategory;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, activeCategory, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, { category: CategoryDTO; items: ProductDTO[] }>();
    for (const c of categories) {
      map.set(c.slug, { category: c, items: [] });
    }
    for (const item of filtered) {
      const bucket = map.get(item.category.slug);
      if (bucket) {
        bucket.items.push(item);
      }
    }
    return Array.from(map.values()).filter((g) => g.items.length > 0);
  }, [categories, filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center rounded-md border border-[#FFD400]/30 bg-[#FFD400]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#FFD400]">
            Complete Menu
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            All {products.length} Eat N Treat Favorites
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD] sm:text-base">
            Explore our official menu posters and every burger, sandwich, fry,
            momo, brownie, roll, frozen starter, and pizza. Order directly via
            Swiggy or Zomato.
          </p>
        </div>

        <button
          type="button"
          onClick={openOrderChoice}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-[#FFD400] px-5 text-sm font-extrabold text-[#050505] shadow-[0_0_24px_rgba(255,212,0,0.3)] transition-all hover:bg-[#FFC000]"
        >
          <span>Order Now</span>
          <ExternalLink className="h-4 w-4" />
        </button>
      </div>

      {/* First show the two official Eat N Treat menu images */}
      <div className="mt-8">
        <MenuPostersShowcase />
      </div>

      {/* Filters */}
      <div className="mt-10 space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#BDBDBD]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any dish..."
            aria-label="Search all dishes"
            className="h-11 w-full rounded-xl border border-white/15 bg-[#111111] pl-10 pr-4 text-sm text-white placeholder-[#BDBDBD]/60 focus:border-[#FFD400] focus:outline-none"
          />
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`shrink-0 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
              activeCategory === "all"
                ? "bg-[#FFD400] text-[#050505]"
                : "border border-white/10 bg-[#111111] text-[#BDBDBD] hover:text-white"
            }`}
          >
            All Categories ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`shrink-0 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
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

      {/* Catalog Grid */}
      <div className="mt-10 space-y-12">
        {grouped.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-12 text-center">
            <h2 className="font-display text-xl font-bold text-white">
              No dishes matched your search
            </h2>
            <p className="mt-2 text-sm text-[#BDBDBD]">
              Try clearing your filter to view all 31 menu items.
            </p>
          </div>
        ) : (
          grouped.map(({ category, items }) => (
            <section key={category.slug}>
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="font-display text-2xl font-extrabold text-white">
                  {category.name}
                </h2>
                <span className="font-mono text-xs font-bold text-[#FFD400]">
                  {items.length} {items.length === 1 ? "item" : "items"}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((product) => (
                  <ProductMenuCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
