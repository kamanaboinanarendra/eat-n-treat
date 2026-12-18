"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatRupeesFromPaise } from "@/lib/money";

export function CartDrawer() {
  const {
    items,
    isHydrated,
    totalQuantity,
    subtotalPaise,
    isCartOpen,
    closeCart,
    openFullMenu,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0B0B0B] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#FFD400]" />
                <h2 className="font-display text-lg font-extrabold text-white">
                  Your Cart
                </h2>
                <span className="rounded-full bg-[#FFD400]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#FFD400]">
                  {isHydrated ? totalQuantity : 0} items
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#111111] text-[#BDBDBD] transition-colors hover:border-[#FFD400] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#111111] text-[#FFD400]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">
                    Your cart is empty
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-[#BDBDBD]">
                    Explore our flame-seared burgers, stone-baked pizzas, rolls,
                    and molten chocolate brownies to start your order.
                  </p>
                  <button
                    type="button"
                    onClick={openFullMenu}
                    className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFD400] px-5 text-sm font-bold text-[#050505] transition-colors hover:bg-[#FFC000]"
                  >
                    <span>Browse Full Menu</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {items.map((item) => (
                    <div
                      key={item.lineKey}
                      data-testid={`cart-item-${item.productSlug}`}
                      className="rounded-xl border border-white/10 bg-[#111111] p-3.5"
                    >
                      <div className="flex gap-3">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#050505]">
                          <Image
                            src={item.image}
                            alt={item.productName}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-sm font-bold text-white">
                              {item.productName}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeItem(item.lineKey)}
                              aria-label={`Remove ${item.productName}`}
                              className="text-[#BDBDBD] transition-colors hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {item.selectedVariantName && (
                            <p className="mt-0.5 text-xs font-medium text-[#FFD400]">
                              Size: {item.selectedVariantName}
                            </p>
                          )}

                          {item.selectedOptions.length > 0 && (
                            <p className="mt-0.5 text-xs text-[#BDBDBD]">
                              Add-ons:{" "}
                              {item.selectedOptions
                                .map((o) => `${o.name} (+${formatRupeesFromPaise(o.additionalPrice)})`)
                                .join(", ")}
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#050505] p-0.5">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  updateQuantity(item.lineKey, item.quantity - 1)
                                }
                                className="inline-flex h-7 w-7 items-center justify-center rounded text-[#BDBDBD] hover:bg-[#1A1A1A] hover:text-white"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs font-bold text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() =>
                                  updateQuantity(item.lineKey, item.quantity + 1)
                                }
                                className="inline-flex h-7 w-7 items-center justify-center rounded text-[#BDBDBD] hover:bg-[#1A1A1A] hover:text-white"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-extrabold text-[#FFD400]">
                              {formatRupeesFromPaise(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/10 bg-[#111111] px-5 py-4">
                <div className="flex items-center justify-between text-sm text-[#BDBDBD]">
                  <span>Total Items</span>
                  <span className="font-mono font-semibold text-white">
                    {totalQuantity}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-base font-bold text-white">
                    Subtotal
                  </span>
                  <span
                    data-testid="cart-subtotal"
                    className="font-mono text-2xl font-extrabold text-[#FFD400]"
                  >
                    {formatRupeesFromPaise(subtotalPaise)}
                  </span>
                </div>

                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-white/15 px-4 text-xs font-semibold text-[#BDBDBD] transition-colors hover:border-red-400/50 hover:text-red-300"
                  >
                    Clear
                  </button>
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    data-testid="cart-proceed-checkout"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-5 text-sm font-extrabold text-[#050505] shadow-[0_0_20px_rgba(255,212,0,0.28)] transition-all hover:bg-[#FFC000]"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
