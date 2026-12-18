"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  InstagramLogoIcon,
  PartnerOrderLinks,
  SwiggyLogoIcon,
  WhatsAppLogoIcon,
  ZomatoLogoIcon,
  getShopWhatsAppOrderUrl,
} from "@/components/PartnerLogos";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/CartContext";
import { SectionId, useSectionNav } from "@/context/SectionNavContext";

const NAV_LINKS: { id: SectionId; label: string; href: string }[] = [
  { id: "home", label: "Home", href: "/#home" },
  { id: "menu", label: "Menu", href: "/#menu" },
  { id: "about", label: "About", href: "/#about" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { openOrderChoice } = useCart();
  const sectionNav = useSectionNav();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdminRoute = pathname?.startsWith("/admin");
  if (isAdminRoute) return null;

  const isHomePage = pathname === "/";

  const handleSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: SectionId
  ) => {
    if (isHomePage && sectionNav) {
      e.preventDefault();
      sectionNav.setActiveSection(id);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#FFD400]/20 bg-[#050505]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <Link
          href="/#home"
          onClick={(e) => handleSectionClick(e, "home")}
          aria-label="Eat N Treat Home"
          className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400]"
        >
          <BrandLogo />
        </Link>

        {/* Center: Highlighted Top Navigation Options (Horizontal Slide Triggers) */}
        <nav
          aria-label="Primary Navigation"
          data-testid="navbar-links"
          className="hidden items-center gap-1.5 rounded-full border border-[#FFD400]/35 bg-[#111111]/95 p-1 shadow-[0_0_24px_rgba(255,212,0,0.14)] lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              isHomePage && sectionNav?.activeSection === link.id;
            return (
              <Link
                key={link.id}
                href={link.href}
                onClick={(e) => handleSectionClick(e, link.id)}
                data-testid={`nav-option-${link.id}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400] ${
                  isActive
                    ? "bg-[#FFD400] text-[#050505] shadow-[0_0_16px_rgba(255,212,0,0.45)]"
                    : "text-white hover:bg-[#FFD400]/20 hover:text-[#FFD400]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/menu"
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400] ${
              pathname === "/menu"
                ? "bg-[#FFD400] text-[#050505] shadow-[0_0_16px_rgba(255,212,0,0.45)]"
                : "border border-[#FFD400]/40 bg-[#FFD400]/10 text-[#FFD400] hover:bg-[#FFD400] hover:text-[#050505]"
            }`}
          >
            Full Menu
          </Link>
        </nav>

        {/* Right: Zomato, Swiggy, Instagram + Order Now + Eat N Treat Shop Image Logo */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="hidden xl:flex">
            <PartnerOrderLinks />
          </div>
          <div className="hidden sm:flex xl:hidden">
            <PartnerOrderLinks compact />
          </div>

          <button
            type="button"
            onClick={openOrderChoice}
            data-testid="navbar-order-now"
            className="hidden h-9 items-center justify-center rounded-lg bg-[#FFD400] px-3.5 text-xs font-extrabold text-[#050505] shadow-[0_0_20px_rgba(255,212,0,0.28)] transition-all hover:bg-[#FFC000] hover:shadow-[0_0_26px_rgba(255,212,0,0.45)] active:scale-[0.98] sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Order Now
          </button>

          {/* Top-Right Eat N Treat Shop Storefront Emblem (replaces Cart) */}
          <Link
            href="/#about"
            onClick={(e) => handleSectionClick(e, "about")}
            data-testid="navbar-shop-logo"
            title="Visit Eat N Treat Shop Details"
            aria-label="Eat N Treat Storefront"
            className="group relative flex h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-[#FFD400]/70 bg-[#111111] shadow-[0_0_18px_rgba(255,212,0,0.28)] transition-transform hover:scale-105 hover:border-[#FFD400]"
          >
            <Image
              src="/images/shop/eat-n-treat-shop.webp"
              alt="Eat N Treat Shop"
              fill
              sizes="40px"
              className="object-cover"
            />
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#111111] text-white transition-colors hover:border-[#FFD400]/60 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Menu Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#0A0A0A] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => {
              const isActive =
                isHomePage && sectionNav?.activeSection === link.id;
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleSectionClick(e, link.id)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "border-[#FFD400] bg-[#FFD400] text-[#050505]"
                      : "border-white/10 bg-[#111111] text-white hover:border-[#FFD400] hover:text-[#FFD400]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/menu"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-[#FFD400]/40 bg-[#FFD400]/10 px-4 py-2.5 text-sm font-bold text-[#FFD400]"
            >
              Full Menu Page
            </Link>

            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <a
                href={siteConfig.deliveryPlatforms.zomatoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E23744] text-xs font-extrabold text-white"
              >
                <ZomatoLogoIcon className="h-4 w-4" />
                <span>Zomato</span>
              </a>
              <a
                href={siteConfig.deliveryPlatforms.swiggyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#FC8019] text-xs font-extrabold text-white"
              >
                <SwiggyLogoIcon className="h-4 w-4" />
                <span>Swiggy</span>
              </a>
              <a
                href={getShopWhatsAppOrderUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-extrabold text-[#050505]"
              >
                <WhatsAppLogoIcon className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              {siteConfig.social.instagram && (
                <a
                  href={siteConfig.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-xs font-extrabold text-white"
                >
                  <InstagramLogoIcon className="h-4 w-4" />
                  <span>Instagram</span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openOrderChoice();
              }}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-xl bg-[#FFD400] text-sm font-extrabold text-[#050505] hover:bg-[#FFC000]"
            >
              Order Now
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
