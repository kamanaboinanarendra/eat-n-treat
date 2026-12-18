"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ShoppingBag,
} from "lucide-react";
import { formatRupeesFromPaise } from "@/lib/money";
import { PublicOrderReceipt } from "@/types/menu";

const LAST_RECEIPT_KEY = "eat-n-treat-last-receipt-v1";
let cachedReceiptRaw: string | null = null;
let cachedReceipt: { orderNumber: string; receiptToken: string } | null = null;

function readSavedReceipt(): { orderNumber: string; receiptToken: string } | null {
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

export function OrderSuccessClient() {
  const searchParams = useSearchParams();
  const savedReceipt = useSyncExternalStore(
    subscribeNoop,
    readSavedReceipt,
    () => null
  );
  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const orderNumber =
    searchParams.get("order") ?? savedReceipt?.orderNumber ?? null;
  const token =
    searchParams.get("token") ?? savedReceipt?.receiptToken ?? null;

  const [receipt, setReceipt] = useState<PublicOrderReceipt | null>(null);
  const [fetchedKey, setFetchedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const requestKey = orderNumber && token ? `${orderNumber}:${token}` : null;

  useEffect(() => {
    if (!orderNumber || !token || !requestKey) return;

    let cancelled = false;
    fetch(
      `/api/orders/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(token)}`
    )
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.ok) {
          throw new Error(json.error || "Unable to verify order receipt.");
        }
        return json.data as PublicOrderReceipt;
      })
      .then((data) => {
        if (!cancelled) {
          setReceipt(data);
          setError(null);
          setFetchedKey(requestKey);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load order receipt."
          );
          setFetchedKey(requestKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [orderNumber, token, requestKey]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  if (!isHydrated || (requestKey && fetchedKey !== requestKey)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="h-80 animate-pulse rounded-2xl border border-white/10 bg-[#111111]" />
      </div>
    );
  }

  if (!requestKey || error || !receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-red-500/30 bg-[#111111] p-8">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-400" />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-white">
            Receipt Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#BDBDBD]">
            {error ??
              "Missing order number or receipt verification token. Please access this page via your order confirmation link."}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFD400] px-6 text-sm font-extrabold text-[#050505] hover:bg-[#FFC000]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#FFD400]/30 bg-[#111111] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.8)] sm:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <span className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#FFD400]">
            Eat N Treat Order Confirmed
          </span>
          <h1
            data-testid="order-success-heading"
            className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl"
          >
            Thank You, {receipt.customerName}!
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#BDBDBD]">
            Your order has been saved to our kitchen queue and is currently{" "}
            <span className="font-bold text-[#FFD400]">{receipt.status}</span>.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#050505] p-5 sm:grid-cols-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#BDBDBD]">
              Order Number
            </div>
            <div
              data-testid="order-success-number"
              className="mt-1 font-mono text-base font-extrabold text-[#FFD400]"
            >
              {receipt.orderNumber}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#BDBDBD]">
              Order Date
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              {new Date(receipt.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#BDBDBD]">
              Status
            </div>
            <div className="mt-1 inline-flex rounded-full bg-[#FFD400]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#FFD400]">
              {receipt.status}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#BDBDBD]">
            Ordered Items
          </h2>
          <div className="mt-3 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#080808] px-4">
            {receipt.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 py-3.5"
              >
                <div>
                  <div className="text-sm font-bold text-white">
                    {item.productName} × {item.quantity}
                  </div>
                  {item.selectedVariant && (
                    <div className="text-xs text-[#FFD400]">
                      Size: {item.selectedVariant}
                    </div>
                  )}
                  {item.extraOptions.length > 0 && (
                    <div className="text-xs text-[#BDBDBD]">
                      Extras:{" "}
                      {item.extraOptions
                        .map(
                          (o) =>
                            `${o.name} (+${formatRupeesFromPaise(o.additionalPrice)})`
                        )
                        .join(", ")}
                    </div>
                  )}
                </div>
                <div className="font-mono text-sm font-bold text-[#FFD400]">
                  {formatRupeesFromPaise(item.totalPrice)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
          <div>
            <span className="font-display text-lg font-bold text-white">
              Total Payable (Pay on Delivery / Pickup)
            </span>
            <p className="text-xs text-[#BDBDBD]">
              Order details protected by private receipt token.
            </p>
          </div>
          <span
            data-testid="order-success-total"
            className="font-mono text-3xl font-extrabold text-[#FFD400]"
          >
            {formatRupeesFromPaise(receipt.totalAmount)}
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-5 text-sm font-extrabold text-[#050505] hover:bg-[#FFC000]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Homepage</span>
          </Link>

          <Link
            href="/menu"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#050505] px-5 text-sm font-bold text-white hover:border-[#FFD400]"
          >
            <ShoppingBag className="h-4 w-4 text-[#FFD400]" />
            <span>Order More Food</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#050505] px-4 text-xs font-bold text-[#BDBDBD] hover:border-[#FFD400] hover:text-white"
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span>Receipt Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Receipt Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
