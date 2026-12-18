import type { Metadata } from "next";
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { FloatingOrderButton } from "@/components/FloatingOrderButton";
import { Footer } from "@/components/Footer/Footer";
import { Navbar } from "@/components/Navbar/Navbar";
import { OrderChoiceModal } from "@/components/OrderChoiceModal";
import { FullMenuDrawer } from "@/components/OrderDrawer/FullMenuDrawer";
import { siteConfig } from "@/config/site";
import { CartProvider } from "@/context/CartContext";
import { SectionNavProvider } from "@/context/SectionNavContext";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteConfig.brandName} — ${siteConfig.tagline} | Interactive 3D Food Ordering`,
    template: `%s | ${siteConfig.brandName}`,
  },
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.brandName,
    images: [
      {
        url: "/images/food/burger-hero.webp",
        width: 900,
        height: 900,
        alt: "Eat N Treat Signature Burger",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const restaurantJsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: siteConfig.brandName,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    servesCuisine: ["Fast Food", "Burgers", "Pizza", "Sandwiches", "Desserts"],
    priceRange: "₹50 - ₹150",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Guntur",
      addressRegion: "Andhra Pradesh",
      addressCountry: "IN",
    },
    url: siteUrl,
  };

  return (
    <html
      lang="en"
      className={`${outfit.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-[#050505] text-white antialiased selection:bg-[#FFD400] selection:text-[#050505]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(restaurantJsonLd),
          }}
        />
        <CartProvider>
          <SectionNavProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <FloatingOrderButton />
            <OrderChoiceModal />
            <FullMenuDrawer />
          </SectionNavProvider>
        </CartProvider>
      </body>
    </html>
  );
}
