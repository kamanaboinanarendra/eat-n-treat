import React from "react";
import { AboutSection } from "@/components/About/AboutSection";
import { ContactSection } from "@/components/Contact/ContactSection";
import { HeroSection } from "@/components/Hero/HeroSection";
import { HorizontalDeck } from "@/components/HorizontalDeck";
import { HomeMenuSection } from "@/components/Menu/HomeMenuSection";
import { getAllCategories, getMenuProducts } from "@/services/menu.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: Awaited<ReturnType<typeof getAllCategories>> = [];
  let products: Awaited<ReturnType<typeof getMenuProducts>> = [];
  let dbError = false;

  try {
    [categories, products] = await Promise.all([
      getAllCategories(),
      getMenuProducts(),
    ]);
  } catch (error) {
    console.error("HomePage failed to load menu from PostgreSQL:", error);
    dbError = true;
  }

  if (dbError || categories.length === 0 || products.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="rounded-2xl border border-[#FFD400]/30 bg-[#111111] p-8">
          <h1 className="font-display text-3xl font-extrabold text-white">
            Eat N Treat Kitchen Menu Unavailable
          </h1>
          <p className="mt-3 text-sm text-[#BDBDBD]">
            We could not load the live food catalog from PostgreSQL right now.
            Verify your <code className="font-mono text-[#FFD400]">DATABASE_URL</code>{" "}
            connection, run migrations, and seed the database.
          </p>
        </div>
      </section>
    );
  }

  return (
    <HorizontalDeck
      home={<HeroSection categories={categories} products={products} />}
      menu={<HomeMenuSection categories={categories} products={products} />}
      about={<AboutSection />}
      contact={<ContactSection />}
    />
  );
}
