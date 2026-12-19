"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, UtensilsCrossed, X } from "lucide-react";
import {
  SwiggyLogoIcon,
  WhatsAppLogoIcon,
  ZomatoLogoIcon,
  getShopWhatsAppOrderUrl,
} from "@/components/PartnerLogos";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/CartContext";
import { DELIVERY_QUOTES } from "@/data/foodQuotes";

export function OrderChoiceModal() {
  const { isOrderChoiceOpen, closeOrderChoice, openFullMenu } = useCart();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const waUrl = getShopWhatsAppOrderUrl();

  useEffect(() => {
    if (!isOrderChoiceOpen) return;
    const timer = window.setInterval(() => {
      setQuoteIdx((i) => (i + 1) % DELIVERY_QUOTES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isOrderChoiceOpen]);

  return (
    <AnimatePresence>
      {isOrderChoiceOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose Ordering Platform"
          data-testid="order-choice-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOrderChoice}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotateX: -8, y: 14 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            className="relative z-10 max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#FFD400]/45 bg-[#111111] p-4 shadow-[0_24px_70px_rgba(0,0,0,0.9)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3.5 sm:pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400]">
                  Eat N Treat • Order Now
                </span>
                <h2 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
                  Swiggy, Zomato or WhatsApp
                </h2>
              </div>
              <button
                type="button"
                onClick={closeOrderChoice}
                aria-label="Close order options"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#050505] text-[#BDBDBD] hover:border-[#FFD400] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Animated Delivery Quote */}
            <div className="mt-3 rounded-xl border border-[#FFD400]/20 bg-[#080808] px-3.5 py-2.5 text-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={quoteIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="text-xs font-bold italic text-[#FFD400]"
                >
                  &ldquo;{DELIVERY_QUOTES[quoteIdx]}&rdquo;
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Ordering Options: Zomato, Swiggy & Direct Shop WhatsApp */}
            <div className="mt-4 space-y-3">
              <a
                href={siteConfig.deliveryPlatforms.zomatoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeOrderChoice}
                data-testid="order-choice-zomato"
                className="group flex items-center justify-between rounded-2xl border border-[#E23744]/80 bg-[#E23744] p-3.5 text-white shadow-[0_0_24px_rgba(226,55,68,0.3)] transition-all hover:scale-[1.02] hover:bg-[#cb2b37]"
              >
                <div className="flex items-center gap-3.5">
                  <ZomatoLogoIcon className="h-10 w-10 rounded-xl ring-2 ring-white/40" />
                  <div>
                    <div className="font-display text-lg font-extrabold leading-tight">
                      Order on Zomato
                    </div>
                    <div className="text-xs text-white/85">
                      Eat N Treat • Amaravathi Road, Guntur
                    </div>
                  </div>
                </div>
                <ExternalLink className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </a>

              <a
                href={siteConfig.deliveryPlatforms.swiggyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeOrderChoice}
                data-testid="order-choice-swiggy"
                className="group flex items-center justify-between rounded-2xl border border-[#FC8019]/80 bg-[#FC8019] p-3.5 text-white shadow-[0_0_24px_rgba(252,128,25,0.3)] transition-all hover:scale-[1.02] hover:bg-[#e8700e]"
              >
                <div className="flex items-center gap-3.5">
                  <SwiggyLogoIcon className="h-10 w-10 rounded-xl ring-2 ring-white/40" />
                  <div>
                    <div className="font-display text-lg font-extrabold leading-tight">
                      Order on Swiggy
                    </div>
                    <div className="text-xs text-white/85">
                      Eat N Treat • Lakshmipuram, Guntur
                    </div>
                  </div>
                </div>
                <ExternalLink className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </a>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeOrderChoice}
                data-testid="order-choice-whatsapp"
                className="group flex items-center justify-between rounded-2xl border border-[#25D366]/80 bg-[#25D366] p-3.5 text-[#050505] shadow-[0_0_24px_rgba(37,211,102,0.3)] transition-all hover:scale-[1.02] hover:bg-[#20bd5a]"
              >
                <div className="flex items-center gap-3.5">
                  <WhatsAppLogoIcon className="h-10 w-10 rounded-xl ring-2 ring-black/15" />
                  <div>
                    <div className="font-display text-lg font-extrabold leading-tight">
                      Order on WhatsApp
                    </div>
                    <div className="font-mono text-xs font-semibold text-[#050505]/80">
                      {siteConfig.contact.whatsappDisplay} • Direct Shop Chat
                    </div>
                  </div>
                </div>
                <ExternalLink className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4 text-center">
              <button
                type="button"
                onClick={openFullMenu}
                data-testid="order-choice-website-menu"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#FFD400]/40 bg-[#050505] px-4 text-xs font-bold text-[#FFD400] transition-colors hover:bg-[#FFD400] hover:text-[#050505]"
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Browse Complete Menu</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
