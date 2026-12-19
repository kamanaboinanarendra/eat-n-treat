"use client";

import React, { useMemo, useState } from "react";
import { CategorySelector } from "@/components/CategorySelector/CategorySelector";
import { FoodShowcaseStage } from "@/components/FoodShowcase/FoodShowcaseStage";
import { DeveloperContactFooterBlock } from "@/components/Footer/DeveloperContactModal";
import { ProductInfoPanel } from "@/components/PricePanel/ProductInfoPanel";
import { ProductCarousel } from "@/components/ProductCarousel/ProductCarousel";
import { useCart } from "@/context/CartContext";
import { CategoryDTO, ProductDTO } from "@/types/menu";

interface HeroSectionProps {
  categories: CategoryDTO[];
  products: ProductDTO[];
}

export function HeroSection({ categories, products }: HeroSectionProps) {
  const { openFullMenu } = useCart();

  // Default to "burgers" on initial page load
  const defaultCategorySlug = useMemo(() => {
    const burgers = categories.find((c) => c.slug === "burgers");
    return burgers ? burgers.slug : categories[0]?.slug ?? "burgers";
  }, [categories]);

  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState<string>(defaultCategorySlug);

  const categoryProducts = useMemo(() => {
    return products.filter((p) => p.category.slug === selectedCategorySlug);
  }, [products, selectedCategorySlug]);

  const defaultBurgerId = useMemo(() => {
    const signature = products.find((p) => p.slug === "chicken-cheese-burger");
    return signature?.id ?? categoryProducts[0]?.id ?? "";
  }, [products, categoryProducts]);

  const [selectedProductId, setSelectedProductId] =
    useState<string>(defaultBurgerId);

  const selectedProduct = useMemo(() => {
    return (
      categoryProducts.find((p) => p.id === selectedProductId) ??
      categoryProducts[0] ??
      products[0]
    );
  }, [categoryProducts, selectedProductId, products]);

  const handleSelectCategory = (slug: string) => {
    setSelectedCategorySlug(slug);
    const nextList = products.filter((p) => p.category.slug === slug);
    if (slug === "burgers") {
      const heroBurger = nextList.find((p) => p.slug === "chicken-cheese-burger");
      setSelectedProductId(heroBurger?.id ?? nextList[0]?.id ?? "");
    } else {
      setSelectedProductId(nextList[0]?.id ?? "");
    }
  };

  if (!selectedProduct) {
    return null;
  }

  return (
    <section className="relative flex min-h-full flex-col justify-between bg-transparent pb-16 pt-3 sm:pb-12 sm:pt-5 lg:pb-6">
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-3.5 sm:px-6 lg:px-8">
        {/* Top Brand Eyebrow */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111111]/85 px-2.5 py-1 backdrop-blur-sm sm:px-3">
            <span className="h-2 w-2 rounded-full bg-[#FFD400] shadow-[0_0_8px_#FFD400]" />
            <span className="text-[10px] font-semibold tracking-wide text-[#BDBDBD] sm:text-[11px]">
              EAT N TREAT •{" "}
              <span className="text-[#FFD400]">YOU EAT, WE TREAT.</span>
            </span>
          </div>

          <button
            type="button"
            onClick={openFullMenu}
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD400] underline-offset-4 transition-colors hover:text-[#FFC000] hover:underline sm:text-xs sm:tracking-[0.16em]"
          >
            Browse All {products.length} Dishes →
          </button>
        </div>

        {/* Main 2-Column Interactive 3D Showcase + Open Category Items List */}
        <div
          id="menu-showcase"
          className="grid grid-cols-1 items-center gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-8"
        >
          <div className="lg:col-span-7">
            <FoodShowcaseStage
              product={selectedProduct}
              categorySlug={selectedCategorySlug}
            />
          </div>

          <div className="lg:col-span-5">
            <ProductInfoPanel
              categorySlug={selectedCategorySlug}
              products={categoryProducts}
              selectedProduct={selectedProduct}
              onSelectProduct={(prod) => setSelectedProductId(prod.id)}
            />
          </div>
        </div>

        {/* Bottom Selectors: Categories + 3D Category Items Strip */}
        <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
          <CategorySelector
            categories={categories}
            selectedSlug={selectedCategorySlug}
            onSelectCategory={handleSelectCategory}
          />

          <ProductCarousel
            categorySlug={selectedCategorySlug}
            products={categoryProducts}
            selectedProductId={selectedProduct.id}
            onSelectProduct={(prod) => setSelectedProductId(prod.id)}
          />
        </div>

        <DeveloperContactFooterBlock />
      </div>
    </section>
  );
}
