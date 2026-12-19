import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2 select-none sm:gap-3">
      <div
        data-testid="brand-circular-logo"
        className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-[#FFD400]/70 bg-[#050505] shadow-[0_0_22px_rgba(255,212,0,0.28)] sm:h-11 sm:w-11"
      >
        <Image
          src="/images/brand/eat-n-treat-logo.webp"
          alt="Eat N Treat Logo"
          fill
          sizes="44px"
          className="object-cover"
          priority
        />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-base font-extrabold tracking-tight text-white sm:text-lg">
            EAT <span className="text-[#FFD400]">N</span> TREAT
          </span>
          <span className="text-[9px] font-medium uppercase tracking-[0.14em] text-[#BDBDBD] sm:text-[10px] sm:tracking-[0.22em]">
            You Eat, We Treat.
          </span>
        </div>
      )}
    </div>
  );
}
