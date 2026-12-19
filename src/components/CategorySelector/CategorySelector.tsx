"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { CategoryDTO } from "@/types/menu";

interface CategorySelectorProps {
  categories: CategoryDTO[];
  selectedSlug: string;
  onSelectCategory: (slug: string) => void;
}

export function CategorySelector({
  categories,
  selectedSlug,
  onSelectCategory,
}: CategorySelectorProps) {
  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BDBDBD]">
          Explore Categories
        </span>
        <span className="text-xs font-mono text-[#FFD400]">
          {categories.length} Collections
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Food Categories"
        data-horizontal-scroll="true"
        className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 pt-1 sm:gap-4"
      >
        {categories.map((category) => {
          const isSelected = category.slug === selectedSlug;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`category-tab-${category.slug}`}
              onClick={() => onSelectCategory(category.slug)}
              className="group relative flex w-20 shrink-0 flex-col items-center text-center focus-visible:outline-none sm:w-24 lg:w-28"
            >
              <div
                className={`relative h-12 w-12 overflow-hidden rounded-full border-2 bg-[#111111] transition-all duration-200 sm:h-14 sm:w-14 ${
                  isSelected
                    ? "border-[#FFD400] ring-3 ring-[#FFD400]/25 shadow-[0_0_22px_rgba(255,212,0,0.3)]"
                    : "border-white/15 group-hover:border-white/40"
                }`}
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="72px"
                  className="object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>

              <span
                className={`mt-2 text-xs font-bold leading-tight transition-colors ${
                  isSelected ? "text-[#FFD400]" : "text-white group-hover:text-[#FFD400]"
                }`}
              >
                {category.name}
              </span>

              {typeof category.productCount === "number" && (
                <span className="mt-0.5 text-[10px] text-[#BDBDBD]">
                  {category.productCount}{" "}
                  {category.productCount === 1 ? "item" : "items"}
                </span>
              )}

              {isSelected && (
                <motion.span
                  layoutId="active-category-indicator"
                  className="mt-1.5 h-0.5 w-8 rounded-full bg-[#FFD400]"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
