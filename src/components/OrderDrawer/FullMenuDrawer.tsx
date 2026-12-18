"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { MenuPostersShowcase } from "@/components/Menu/MenuPostersShowcase";
import { PartnerOrderLinks } from "@/components/PartnerLogos";
import { useCart } from "@/context/CartContext";
import { CategoryDTO, ProductDTO } from "@/types/menu";
import { ProductMenuCard } from "./ProductMenuCard";

export function FullMenuDrawer() {
  const { isFullMenuOpen, closeFullMenu } = useCart();

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!isFullMenuOpen) return;

    let cancelled = false;
    Promise.all([fetch("/api/menu/categories"), fetch("/api/menu/products")])
      .then(async ([catRes, prodRes]) => {
        if (!catRes.ok || !prodRes.ok) {
          throw new Error("Unable to load the menu right now.");
        }
        const [catJson, prodJson] = await Promise.all([
          catRes.json(),
          prodRes.json(),
        ]);
        if (!cancelled) {
          setCategories(catJson.data ?? []);
          setProducts(prodJson.data ?? []);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to fetch menu."
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isFullMenuOpen]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        activeCategory === "all" || p.category.slug === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, activeCategory, searchQuery]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, { category: CategoryDTO; items: ProductDTO[] }>();
    for (const cat of categories) {
      map.set(cat.slug, { category: cat, items: [] });
    }
    for (const item of filteredProducts) {
      const bucket = map.get(item.category.slug);
      if (bucket) {
        bucket.items.push(item);
      } else {
        map.set(item.category.slug, {
          category: {
            id: item.category.id,
            name: item.category.name,
            slug: item.category.slug,
            image: item.image,
            displayOrder: 99,
          },
          items: [item],
        });
      }
    }
    return Array.from(map.values()).filter((g) => g.items.length > 0);
  }, [categories, filteredProducts]);

  return (
    <AnimatePresence>
      {isFullMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Full Menu Ordering Interface"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeFullMenu}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-4xl flex-col border-l border-white/10 bg-[#050505] shadow-2xl"
          >
            {/* Sticky Header */}
            <div className="border-b border-white/10 bg-[#0B0B0B] px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400]">
                    Eat N Treat
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
                    Complete Menu
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeFullMenu}
                  aria-label="Close menu drawer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#111111] text-[#BDBDBD] transition-colors hover:border-[#FFD400] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Search + Category Filter Bar */}
              <div className="mt-4 flex flex-col gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#BDBDBD]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search burgers, pizzas, momos, brownies, rolls..."
                    data-testid="full-menu-search"
                    aria-label="Search menu items"
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#111111] pl-10 pr-4 text-sm text-white placeholder-[#BDBDBD]/60 focus:border-[#FFD400] focus:outline-none"
                  />
                </div>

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
            </div>

            {/* Scrollable Catalog */}
            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFD400]">
                    Official Menu Boards
                  </span>
                  <span className="text-[11px] text-[#BDBDBD]">
                    Click any poster to zoom
                  </span>
                </div>
                <MenuPostersShowcase compact />
              </div>

              {loading && products.length === 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-44 animate-pulse rounded-2xl border border-white/10 bg-[#111111]"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-300">
                  {error}
                </div>
              ) : groupedByCategory.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-display text-lg font-bold text-white">
                    No matching dishes found
                  </p>
                  <p className="mt-1 text-sm text-[#BDBDBD]">
                    Try clearing your search or choosing another category.
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {groupedByCategory.map(({ category, items }) => (
                    <section key={category.slug}>
                      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                        <h3 className="font-display text-lg font-extrabold text-white">
                          {category.name}
                        </h3>
                        <span className="font-mono text-xs text-[#FFD400]">
                          {items.length} {items.length === 1 ? "dish" : "dishes"}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {items.map((product) => (
                          <ProductMenuCard key={product.id} product={product} />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Partner Ordering Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#111111] px-4 py-3.5 sm:px-6">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#FFD400]">
                  Order Online Now
                </div>
                <div className="text-xs text-[#BDBDBD]">
                  Delivered hot via Swiggy or Zomato
                </div>
              </div>
              <PartnerOrderLinks />
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
