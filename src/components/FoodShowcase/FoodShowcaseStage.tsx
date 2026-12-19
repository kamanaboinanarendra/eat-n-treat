"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  SPECIAL_ANIMATED_QUOTES,
  getFoodQuoteForProduct,
} from "@/data/foodQuotes";
import { ProductDTO } from "@/types/menu";

const ThreeFoodAtmosphere = dynamic(() => import("./ThreeFoodAtmosphere"), {
  ssr: false,
  loading: () => null,
});

interface FoodShowcaseStageProps {
  product: ProductDTO;
  categorySlug: string;
}

function getCategoryEffectBadge(categorySlug: string): string {
  switch (categorySlug) {
    case "burgers":
      return "Flame-Seared & Steaming Hot";
    case "pizza":
      return "Oven-Baked Molten Mozzarella";
    case "brownies-and-chocolate":
      return "Warm Glossy Chocolate Lava";
    case "rolls":
      return "Flaky Wrap & Creamy Mayo Swirl";
    case "fries-and-momos":
      return "Crisp Golden Crunch & Steam";
    case "sandwiches":
      return "Char-Pressed Double Decker";
    case "frozen-items":
      return "Golden Panko Crisp";
    default:
      return "Freshly Prepared To Order";
  }
}

export function FoodShowcaseStage({
  product,
  categorySlug,
}: FoodShowcaseStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setQuoteIndex((i) => (i + 1) % SPECIAL_ANIMATED_QUOTES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const activeQuote = SPECIAL_ANIMATED_QUOTES[quoteIndex];
  const itemQuote = getFoodQuoteForProduct(product.slug, categorySlug);
  const isBurger = categorySlug === "burgers";

  return (
    <div
      data-testid="hero-3d-canvas-stage"
      className="relative flex min-h-[285px] w-full flex-col items-center justify-center sm:min-h-[360px] lg:min-h-[400px]"
      style={{ perspective: "1200px" }}
    >
      {/* Special Animated Typography Top-Left */}
      <div
        aria-hidden="true"
        data-testid="animated-food-quote"
        className="pointer-events-none relative z-20 mb-2 self-start max-w-[210px] select-none sm:absolute sm:left-0 sm:top-1 sm:z-0 sm:mb-0 sm:max-w-[240px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={quoteIndex}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 12, rotateX: -20 }
            }
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -10, rotateX: 16 }
            }
            transition={{ duration: 0.45 }}
            className="space-y-0.5 font-display text-sm font-black uppercase leading-[1.02] tracking-tight sm:text-xl lg:text-2xl"
          >
            {activeQuote.lines.map((line, i) => (
              <div
                key={i}
                className={
                  line.highlight
                    ? "text-[#FFD400] drop-shadow-[0_0_16px_rgba(255,212,0,0.3)]"
                    : "text-white/85"
                }
              >
                {line.text}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Studio Glow Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-[78%] w-[78%] rounded-full blur-3xl"
          style={{
            background:
              categorySlug === "brownies-and-chocolate"
                ? "radial-gradient(circle, rgba(217,155,56,0.24) 0%, rgba(74,37,17,0.24) 45%, rgba(5,5,5,0) 75%)"
                : "radial-gradient(circle, rgba(255,212,0,0.22) 0%, rgba(255,192,0,0.08) 45%, rgba(5,5,5,0) 75%)",
          }}
        />
      </div>

      {/* Subtle Architectural Halo Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[76%] w-[76%] max-h-[260px] max-w-[260px] rounded-full border border-[#FFD400]/18 sm:max-h-[340px] sm:max-w-[340px] lg:max-h-[380px] lg:max-w-[380px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[90%] w-[90%] max-h-[310px] max-w-[310px] rounded-full border border-white/[0.05] sm:max-h-[400px] sm:max-w-[400px] lg:max-h-[440px] lg:max-w-[440px]"
      />

      {/* Category-specific WebGL Atmosphere Particles (Steam, Chocolate Lava, Mayo Swirl) */}
      {!prefersReducedMotion && (
        <ThreeFoodAtmosphere categorySlug={categorySlug} />
      )}

      {/* Real Studio Food Image — Performs ONE Smooth 3D Entrance Move and Stops */}
      <div className="relative z-10 flex w-full max-w-[235px] flex-col items-center justify-center sm:max-w-[320px] lg:max-w-[360px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={product.id}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 0,
                    scale: 0.82,
                    rotateY: -22,
                    rotateX: 12,
                    y: 22,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
              rotateY: 0,
              rotateX: 0,
              y: 0,
            }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, y: -10 }
            }
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative aspect-square w-full overflow-hidden rounded-full ring-1 ring-[#FFD400]/25 shadow-[0_28px_65px_rgba(0,0,0,0.95)]"
          >
            <Image
              src={product.image}
              alt={`${product.name} — Eat N Treat`}
              fill
              priority={isBurger}
              data-testid="hero-real-food-image"
              sizes="(max-width: 640px) 84vw, (max-width: 1024px) 52vw, 360px"
              className="object-cover object-center"
            />

            {/* Soft edge vignette blending seamlessly into #050505 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at center, rgba(5,5,5,0) 58%, rgba(5,5,5,0.62) 80%, #050505 98%)",
              }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Grounded Studio Shadow */}
        <div
          aria-hidden="true"
          className="mt-1 h-6 w-[66%] rounded-full bg-black/90 blur-xl"
        />

        {/* Dish-matched quote & category effect pill */}
        <div className="mt-1.5 flex flex-col items-center gap-1.5 text-center">
          <div
            data-testid="item-matched-quote"
            className="max-w-md font-display text-xs font-semibold italic tracking-wide text-[#FFD400]/95 sm:text-sm"
          >
            &ldquo;{itemQuote}&rdquo;
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111111]/90 px-3 py-1 text-[11px] font-medium tracking-wide text-[#BDBDBD] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFD400] shadow-[0_0_8px_#FFD400]" />
            <span>{getCategoryEffectBadge(categorySlug)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
