import type { Metadata } from "next";
import React, { Suspense } from "react";
import { OrderSuccessClient } from "@/components/Checkout/OrderSuccessClient";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Your Eat N Treat order confirmation and itemized receipt.",
};

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16">
          <div className="h-80 animate-pulse rounded-2xl border border-white/10 bg-[#111111]" />
        </div>
      }
    >
      <OrderSuccessClient />
    </Suspense>
  );
}
