"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { z } from "zod";
import { isWhatsAppConfigured, siteConfig } from "@/config/site";
import { useCart } from "@/context/CartContext";
import { formatRupeesFromPaise } from "@/lib/money";

const LAST_RECEIPT_KEY = "eat-n-treat-last-receipt-v1";
let cachedReceiptRaw: string | null = null;
let cachedReceipt: { orderNumber: string; receiptToken: string } | null = null;

function getLastReceiptSnapshot(): {
  orderNumber: string;
  receiptToken: string;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_RECEIPT_KEY);
    if (raw === cachedReceiptRaw) return cachedReceipt;
    cachedReceiptRaw = raw;
    if (!raw) {
      cachedReceipt = null;
      return null;
    }
    const parsed = JSON.parse(raw);
    cachedReceipt =
      parsed?.orderNumber && parsed?.receiptToken ? parsed : null;
    return cachedReceipt;
  } catch {
    return null;
  }
}

const subscribeNoop = () => () => {};

const checkoutFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (minimum 2 characters)")
    .max(80, "Name cannot exceed 80 characters"),
  phone: z
    .string()
    .trim()
    .regex(
      /^[+]?[0-9\s-]{10,16}$/,
      "Enter a valid 10-15 digit mobile number"
    ),
  address: z
    .string()
    .trim()
    .min(6, "Please enter your complete delivery address")
    .max(300, "Address cannot exceed 300 characters"),
  instructions: z
    .string()
    .trim()
    .max(300, "Instructions cannot exceed 300 characters")
    .optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ent-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function CheckoutClient() {
  const router = useRouter();
  const {
    items,
    isHydrated,
    subtotalPaise,
    totalQuantity,
    updateQuantity,
    removeItem,
    clearCart,
    openFullMenu,
  } = useCart();

  const lastReceipt = useSyncExternalStore(
    subscribeNoop,
    getLastReceiptSnapshot,
    () => null
  );

  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submittingWhatsApp, setSubmittingWhatsApp] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [whatsappNotice, setWhatsappNotice] = useState<{
    message: string;
    url: string | null;
    preview: string;
  } | null>(null);

  const whatsappEnabled = isWhatsAppConfigured(siteConfig.contact.whatsappNumber);

  const [idempotencyKey] = useState<string>(() => createIdempotencyKey());

  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerName: "",
      phone: "",
      address: "",
      instructions: "",
    },
  });

  const buildApiItems = () =>
    items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      variantId: item.selectedVariantId,
      optionIds: item.selectedOptions.map((o) => o.id),
    }));

  const onPlaceWebsiteOrder = handleSubmit(async (values) => {
    if (items.length === 0 || submittingOrder) return;

    setServerError(null);
    setWhatsappNotice(null);
    setSubmittingOrder(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: buildApiItems(),
          idempotencyKey: `${idempotencyKey}-${items.length}-${subtotalPaise}`,
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.ok) {
        throw new Error(json.error || "Unable to place your order.");
      }

      const { orderNumber, receiptToken } = json.data as {
        orderNumber: string;
        receiptToken: string;
      };

      try {
        window.localStorage.setItem(
          LAST_RECEIPT_KEY,
          JSON.stringify({ orderNumber, receiptToken })
        );
      } catch {
        // ignore
      }

      clearCart();
      router.push(
        `/order-success?order=${encodeURIComponent(orderNumber)}&token=${encodeURIComponent(receiptToken)}`
      );
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Order submission failed. Please try again."
      );
    } finally {
      setSubmittingOrder(false);
    }
  });

  const handleWhatsAppOrder = async () => {
    if (items.length === 0 || submittingWhatsApp) return;

    setServerError(null);
    const isValid = await trigger();
    if (!isValid) return;

    if (!whatsappEnabled) {
      setServerError(
        `WhatsApp ordering is disabled because ${siteConfig.contact.whatsappDisplay} is a demo placeholder. Configure a valid restaurant WhatsApp number in src/config/site.ts.`
      );
      return;
    }

    setSubmittingWhatsApp(true);
    try {
      const values = getValues();
      const response = await fetch("/api/orders/whatsapp-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: buildApiItems(),
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.ok) {
        throw new Error(json.error || "Failed to generate WhatsApp order.");
      }

      const { configured, whatsappUrl, formattedMessage } = json.data as {
        configured: boolean;
        whatsappUrl: string | null;
        formattedMessage: string;
      };

      if (!configured || !whatsappUrl) {
        setServerError(
          "WhatsApp number is not configured on the server. Please place your order directly on the website."
        );
        return;
      }

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      setWhatsappNotice({
        message:
          "WhatsApp has been opened with your server-verified order summary. Please press Send inside WhatsApp to submit your order to Eat N Treat.",
        url: whatsappUrl,
        preview: formattedMessage,
      });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Could not prepare WhatsApp order."
      );
    } finally {
      setSubmittingWhatsApp(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-[#111111]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BDBDBD] hover:text-[#FFD400]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Checkout & Order Placement
          </h1>
        </div>

        {lastReceipt && (
          <Link
            href={`/order-success?order=${encodeURIComponent(lastReceipt.orderNumber)}&token=${encodeURIComponent(lastReceipt.receiptToken)}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#FFD400]/30 bg-[#111111] px-4 py-2 text-xs font-bold text-[#FFD400] hover:border-[#FFD400]"
          >
            <span>View Last Order ({lastReceipt.orderNumber})</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111111] p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#050505] text-[#FFD400]">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-white">
            Your cart is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#BDBDBD]">
            Add burgers, pizzas, sandwiches, fries, momos, rolls, or chocolate
            brownies before checking out.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={openFullMenu}
              className="inline-flex h-11 items-center rounded-xl bg-[#FFD400] px-6 text-sm font-extrabold text-[#050505] hover:bg-[#FFC000]"
            >
              Browse Full Menu
            </button>
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-xl border border-white/15 px-6 text-sm font-bold text-white hover:border-[#FFD400]"
            >
              Return to Showcase
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <form
              onSubmit={onPlaceWebsiteOrder}
              noValidate
              className="rounded-2xl border border-white/10 bg-[#111111] p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-extrabold text-white">
                Delivery Details
              </h2>
              <p className="mt-1 text-sm text-[#BDBDBD]">
                Enter your contact and delivery information. Official pricing is
                verified on the server before saving your order.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="customerName"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Full Name <span className="text-[#FFD400]">*</span>
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g., Arjun Reddy"
                    {...register("customerName")}
                    aria-invalid={Boolean(errors.customerName)}
                    className="h-12 w-full rounded-xl border border-white/15 bg-[#050505] px-4 text-sm text-white placeholder-[#BDBDBD]/50 focus:border-[#FFD400] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.customerName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Mobile Number <span className="text-[#FFD400]">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="e.g., 9876543210"
                    {...register("phone")}
                    aria-invalid={Boolean(errors.phone)}
                    className="h-12 w-full rounded-xl border border-white/15 bg-[#050505] px-4 font-mono text-sm text-white placeholder-[#BDBDBD]/50 focus:border-[#FFD400] focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="address"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Delivery Address <span className="text-[#FFD400]">*</span>
                  </label>
                  <textarea
                    id="address"
                    rows={3}
                    autoComplete="street-address"
                    placeholder="House/Flat No., Street, Landmark, Guntur"
                    {...register("address")}
                    aria-invalid={Boolean(errors.address)}
                    className="w-full rounded-xl border border-white/15 bg-[#050505] p-3.5 text-sm text-white placeholder-[#BDBDBD]/50 focus:border-[#FFD400] focus:outline-none"
                  />
                  {errors.address && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="instructions"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Cooking / Delivery Instructions (Optional)
                  </label>
                  <textarea
                    id="instructions"
                    rows={2}
                    placeholder="Less spicy, call on arrival, extra ketchup..."
                    {...register("instructions")}
                    aria-invalid={Boolean(errors.instructions)}
                    className="w-full rounded-xl border border-white/15 bg-[#050505] p-3.5 text-sm text-white placeholder-[#BDBDBD]/50 focus:border-[#FFD400] focus:outline-none"
                  />
                  {errors.instructions && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.instructions.message}
                    </p>
                  )}
                </div>
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              {whatsappNotice && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <p className="font-semibold">{whatsappNotice.message}</p>
                      {whatsappNotice.url && (
                        <a
                          href={whatsappNotice.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#FFD400] underline"
                        >
                          <span>Re-open WhatsApp Message</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-7 space-y-3">
                <button
                  type="submit"
                  disabled={submittingOrder || submittingWhatsApp}
                  data-testid="checkout-place-order"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-6 text-sm font-extrabold text-[#050505] shadow-[0_0_24px_rgba(255,212,0,0.3)] transition-all hover:bg-[#FFC000] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingOrder ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Placing Order...</span>
                    </>
                  ) : (
                    <span>
                      Place Order • {formatRupeesFromPaise(subtotalPaise)}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppOrder}
                  disabled={!whatsappEnabled || submittingOrder || submittingWhatsApp}
                  data-testid="checkout-whatsapp-order"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#0A0A0A] px-6 text-sm font-bold text-white transition-colors hover:border-[#FFD400] hover:text-[#FFD400] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingWhatsApp ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Preparing WhatsApp Message...</span>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-4 w-4 text-[#FFD400]" />
                      <span>Order Through WhatsApp</span>
                    </>
                  )}
                </button>

                {!whatsappEnabled && (
                  <p
                    data-testid="whatsapp-config-warning"
                    className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
                  >
                    WhatsApp ordering is currently disabled because{" "}
                    <code className="font-mono text-[#FFD400]">
                      {siteConfig.contact.whatsappDisplay}
                    </code>{" "}
                    is a demo placeholder. Configure a real restaurant WhatsApp
                    number in{" "}
                    <code className="font-mono text-[#FFD400]">
                      src/config/site.ts
                    </code>{" "}
                    to enable WhatsApp checkout. Website orders via{" "}
                    <strong>Place Order</strong> save directly to PostgreSQL.
                  </p>
                )}

                <p className="text-center text-xs text-[#BDBDBD]">
                  Pay on delivery / counter pickup. No online payment is charged
                  on this screen.
                </p>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#111111] p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="font-display text-xl font-extrabold text-white">
                  Order Summary
                </h2>
                <span className="font-mono text-xs font-bold text-[#FFD400]">
                  {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="mt-4 divide-y divide-white/10">
                {items.map((item) => (
                  <div key={item.lineKey} className="py-4 first:pt-0">
                    <div className="flex gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#050505]">
                        <Image
                          src={item.image}
                          alt={item.productName}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-white">
                            {item.productName}
                          </h3>
                          <button
                            type="button"
                            aria-label={`Remove ${item.productName}`}
                            onClick={() => removeItem(item.lineKey)}
                            className="text-[#BDBDBD] hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {item.selectedVariantName && (
                          <p className="text-xs font-medium text-[#FFD400]">
                            Size: {item.selectedVariantName}
                          </p>
                        )}

                        {item.selectedOptions.length > 0 && (
                          <p className="text-xs text-[#BDBDBD]">
                            Extras:{" "}
                            {item.selectedOptions
                              .map(
                                (o) =>
                                  `${o.name} (+${formatRupeesFromPaise(o.additionalPrice)})`
                              )
                              .join(", ")}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#050505] p-0.5">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQuantity(item.lineKey, item.quantity - 1)
                              }
                              className="inline-flex h-6 w-6 items-center justify-center text-[#BDBDBD] hover:text-white"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center font-mono text-xs font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQuantity(item.lineKey, item.quantity + 1)
                              }
                              className="inline-flex h-6 w-6 items-center justify-center text-[#BDBDBD] hover:text-white"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <div className="font-mono text-sm font-extrabold text-[#FFD400]">
                              {formatRupeesFromPaise(
                                item.unitPrice * item.quantity
                              )}
                            </div>
                            <div className="font-mono text-[10px] text-[#BDBDBD]">
                              {formatRupeesFromPaise(item.unitPrice)} ×{" "}
                              {item.quantity}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-sm text-[#BDBDBD]">
                  <span>Items Total</span>
                  <span className="font-mono text-white">
                    {formatRupeesFromPaise(subtotalPaise)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-display text-lg font-bold text-white">
                    Final Order Amount
                  </span>
                  <span
                    data-testid="checkout-total"
                    className="font-mono text-2xl font-extrabold text-[#FFD400]"
                  >
                    {formatRupeesFromPaise(subtotalPaise)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
