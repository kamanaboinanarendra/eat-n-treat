import type { Metadata } from "next";
import React from "react";
import { CheckoutClient } from "@/components/Checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your Eat N Treat cart and place your order online or via WhatsApp.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
