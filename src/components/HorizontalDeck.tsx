"use client";

import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  SECTION_ORDER,
  SectionId,
  useSectionNav,
} from "@/context/SectionNavContext";

interface HorizontalDeckProps {
  home: React.ReactNode;
  menu: React.ReactNode;
  about: React.ReactNode;
  contact: React.ReactNode;
}

const SECTION_LABELS: Record<SectionId, string> = {
  home: "Home",
  menu: "Menu",
  about: "About",
  contact: "Contact",
};

export function HorizontalDeck({
  home,
  menu,
  about,
  contact,
}: HorizontalDeckProps) {
  const nav = useSectionNav();
  const prefersReducedMotion = useReducedMotion();
  const activeIndex = nav?.activeIndex ?? 0;
  const activeSection = nav?.activeSection ?? "home";
  const setActiveSection = nav?.setActiveSection;
  const goNext = nav?.goNext;
  const goPrev = nav?.goPrev;

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const wheelCooldownRef = useRef<number>(0);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        goNext?.();
      } else if (e.key === "ArrowLeft") {
        goPrev?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    // Do not hijack horizontal carousels or inputs
    if (
      target?.closest("[data-horizontal-scroll='true']") ||
      target?.closest("input, textarea, select, button, a")
    ) {
      pointerStartRef.current = null;
      return;
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;

    // Horizontal swipe threshold
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        goNext?.();
      } else {
        goPrev?.();
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-horizontal-scroll='true']")) return;

    const now = Date.now();
    if (now - wheelCooldownRef.current < 450) return;

    if (Math.abs(e.deltaX) > 38 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.3) {
      wheelCooldownRef.current = now;
      if (e.deltaX > 0) {
        goNext?.();
      } else {
        goPrev?.();
      }
    }
  };

  const slides: { id: SectionId; content: React.ReactNode }[] = [
    { id: "home", content: home },
    { id: "menu", content: menu },
    { id: "about", content: about },
    { id: "contact", content: contact },
  ];

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      data-testid="horizontal-deck"
      data-active-section={activeSection}
      className="fixed inset-x-0 bottom-0 top-[110px] z-10 flex w-full flex-col overflow-hidden bg-[#050505] sm:top-[118px] lg:static lg:h-[calc(100dvh-4rem)]"
    >
      {/* Persistent Lightened "EAT N TREAT" Background Watermark Visible Across ALL Slides */}
      <div
        aria-hidden="true"
        data-testid="hero-brand-watermark"
        className="pointer-events-none fixed inset-0 z-0 flex select-none items-center justify-center overflow-hidden"
      >
        <div
          className="absolute h-[280px] w-[280px] rounded-full blur-[90px] sm:h-[420px] sm:w-[420px] sm:blur-[110px] lg:h-[520px] lg:w-[520px] lg:blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,212,0,0.12) 0%, rgba(255,255,255,0.06) 45%, rgba(5,5,5,0) 75%)",
          }}
        />
        <div className="relative flex flex-col items-center justify-center text-center">
          <div
            className="font-display text-[15vw] font-black uppercase leading-none tracking-[-0.04em] text-transparent sm:text-[13vw] lg:text-[11.5rem]"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(255,255,255,0.13) 0%, rgba(255,212,0,0.11) 55%, rgba(255,255,255,0.04) 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              textShadow: "0 0 60px rgba(255, 212, 0, 0.08)",
            }}
          >
            EAT N TREAT
          </div>
          <div className="mt-2 font-display text-xs font-bold uppercase tracking-[0.55em] text-white/[0.11] sm:text-sm">
            YOU EAT, WE TREAT
          </div>
        </div>
      </div>

      {/* Horizontal Slide Track */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <motion.div
          animate={{ x: `-${activeIndex * 100}%` }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 30, mass: 0.9 }
          }
          className="flex h-full w-full"
        >
          {slides.map((slide) => (
            <div
              key={slide.id}
              id={slide.id}
              data-testid={`slide-panel-${slide.id}`}
              aria-hidden={slide.id !== activeSection}
              className="h-full w-full shrink-0 overflow-y-auto overflow-x-hidden overscroll-y-contain"
            >
              {slide.content}
            </div>
          ))}
        </motion.div>

        {/* Subtle Left / Right Slide Controls */}
        {activeIndex > 0 && (
          <button
            type="button"
            onClick={() => goPrev?.()}
            aria-label={`Slide left to ${SECTION_LABELS[SECTION_ORDER[activeIndex - 1]]}`}
            data-testid="deck-prev-btn"
            className="fixed left-3 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#FFD400]/40 bg-[#111111]/90 text-[#FFD400] shadow-lg backdrop-blur-md transition-all hover:scale-110 hover:bg-[#FFD400] hover:text-[#050505] md:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {activeIndex < SECTION_ORDER.length - 1 && (
          <button
            type="button"
            onClick={() => goNext?.()}
            aria-label={`Slide right to ${SECTION_LABELS[SECTION_ORDER[activeIndex + 1]]}`}
            data-testid="deck-next-btn"
            className="fixed right-3 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#FFD400]/40 bg-[#111111]/90 text-[#FFD400] shadow-lg backdrop-blur-md transition-all hover:scale-110 hover:bg-[#FFD400] hover:text-[#050505] md:inline-flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Persistent Bottom Bar: Slide Pills */}
      <div className="relative z-20 flex shrink-0 items-center justify-center gap-2 border-t border-white/10 bg-[#080808]/95 px-3 py-2 backdrop-blur-md sm:px-6 lg:py-1.5">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {SECTION_ORDER.map((id) => {
            const active = id === activeSection;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection?.(id)}
                data-testid={`deck-dot-${id}`}
                className={`rounded-full px-3.5 py-1 text-xs font-extrabold transition-all lg:px-2.5 lg:py-0.5 lg:text-[11px] lg:font-bold ${
                  active
                    ? "bg-[#FFD400] text-[#050505] shadow-[0_0_12px_rgba(255,212,0,0.4)]"
                    : "text-[#BDBDBD] hover:text-white"
                }`}
              >
                {SECTION_LABELS[id]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
