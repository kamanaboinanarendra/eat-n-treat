"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { PartnerOrderLinks } from "@/components/PartnerLogos";
import { siteConfig } from "@/config/site";
import { DeveloperContactFooterBlock } from "./DeveloperContactModal";

export function Footer() {
  const pathname = usePathname();
  const year = new Date().getFullYear();

  // On "/" (horizontal full-window deck) and "/admin", the outer vertical footer is omitted
  // because the Contact slide and persistent bottom bar already provide footer & developer details
  // without vertical scrolling.
  if (pathname === "/" || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-white/10 bg-[#050505] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-center">
          <div>
            <BrandLogo />
            <p className="mt-3 max-w-sm text-sm text-[#BDBDBD]">
              {siteConfig.description}
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <div className="flex flex-wrap gap-6 text-sm font-medium text-[#BDBDBD]">
              <Link href="/#home" className="hover:text-[#FFD400]">
                Home
              </Link>
              <Link href="/#menu" className="hover:text-[#FFD400]">
                Menu
              </Link>
              <Link href="/menu" className="hover:text-[#FFD400]">
                Full Menu
              </Link>
              <Link href="/#about" className="hover:text-[#FFD400]">
                About
              </Link>
              <Link href="/#contact" className="hover:text-[#FFD400]">
                Contact
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                Also Order On:
              </span>
              <PartnerOrderLinks />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 text-xs text-[#BDBDBD] sm:flex-row sm:items-center">
          <p>
            © {year} {siteConfig.brandName}. All rights reserved. {siteConfig.tagline}
          </p>
          <div className="flex items-center gap-4">
            <span>Social Channels:</span>
            <span className="text-white/60">
              {siteConfig.social.instagram ? (
                <a
                  href={siteConfig.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFD400]"
                >
                  Instagram
                </a>
              ) : (
                "Instagram (Configure in site.ts)"
              )}
            </span>
            <span className="text-white/60">
              {siteConfig.social.facebook ? (
                <a
                  href={siteConfig.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFD400]"
                >
                  Facebook
                </a>
              ) : (
                "Facebook (Configure in site.ts)"
              )}
            </span>
          </div>
        </div>

        <DeveloperContactFooterBlock />
      </div>
    </footer>
  );
}
