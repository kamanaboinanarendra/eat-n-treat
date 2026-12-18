import type { Metadata } from "next";
import React from "react";
import { FullMenuPageClient } from "@/components/Menu/FullMenuPageClient";
import { getAllCategories, getMenuProducts } from "@/services/menu.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Full Menu",
  description:
    "Explore the complete Eat N Treat menu: burgers, sandwiches, French fries, momos, brownies, chocolate bowls, rolls, frozen snacks, and pizzas.",
};

export default async function MenuPage() {
  const [categories, products] = await Promise.all([
    getAllCategories(),
    getMenuProducts(),
  ]);

  return <FullMenuPageClient categories={categories} products={products} />;
}
