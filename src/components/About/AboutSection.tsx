import React from "react";
import Image from "next/image";
import { Flame, MapPin, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { DeveloperContactFooterBlock } from "@/components/Footer/DeveloperContactModal";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { siteConfig } from "@/config/site";

const PILLARS = [
  {
    icon: Flame,
    title: "Crafted Fresh to Order",
    detail:
      "Char-grilled burgers, 6\" & 8\" stone-baked pizzas, crispy fries, momos, kathi rolls, and molten chocolate brownies.",
  },
  {
    icon: Sparkles,
    title: "100% Love & Taste — Guntur",
    detail:
      "Honest street-friendly pricing from ₹50 to ₹150 with generous melted cheese and bold spices.",
  },
  {
    icon: ShieldCheck,
    title: "Warm Dining & Fast Takeaway",
    detail:
      "Cozy dine-in counter at Srinagar, Guntur plus instant online, Zomato, Swiggy, and WhatsApp ordering.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="flex min-h-full items-center bg-transparent pb-16 pt-6 sm:py-12"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-3.5 sm:gap-8 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left: 3D Storefront Showcase (Reference Image 1) */}
        <div className="lg:col-span-6">
          <Tilt3DCard intensity={9}>
            <div className="group relative overflow-hidden rounded-3xl border border-[#FFD400]/35 bg-[#111111] p-2 shadow-[0_28px_70px_rgba(0,0,0,0.85)] sm:p-2.5">
              <div className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-[#050505]">
                <Image
                  src="/images/shop/eat-n-treat-shop.webp"
                  alt="Eat N Treat fast food restaurant storefront in Guntur"
                  fill
                  sizes="(max-width: 1024px) 95vw, 560px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"
                />

                {/* 3D Floating Storefront Tag */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FFD400]/30 bg-[#050505]/85 px-3 py-2 backdrop-blur-md sm:bottom-3 sm:left-3 sm:right-3 sm:px-4 sm:py-2.5">
                  <div>
                    <div className="font-display text-xs font-extrabold text-white sm:text-sm">
                      {siteConfig.brandName} • Guntur
                    </div>
                    <div className="text-[10px] font-medium text-[#FFD400] sm:text-[11px]">
                      {siteConfig.tagline}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#FFD400] px-2 py-0.5 font-mono text-[9px] font-black uppercase text-[#050505] sm:px-2.5 sm:py-1 sm:text-[10px]">
                    100% Love & Taste
                  </span>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>

        {/* Right: Shop Details & 3D Menu Pillars */}
        <div className="lg:col-span-6">
          <span className="inline-flex items-center rounded-md border border-[#FFD400]/30 bg-[#FFD400]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#FFD400]">
            About Our Shop
          </span>

          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
            {siteConfig.brandName} —{" "}
            <span className="text-[#FFD400]">{siteConfig.tagline}</span>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#BDBDBD] sm:text-base">
            Visit our signature black-and-yellow kitchen in Guntur for smoky
            burgers, grilled sandwiches, peri-peri fries, steaming momos, flaky
            kathi rolls, crispy frozen starters, stone-baked pizzas, and warm
            molten chocolate bowls.
          </p>

          {/* Direct Store Address & Phone Pills */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={siteConfig.contact.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#111111]/90 p-3 text-xs text-[#BDBDBD] transition-colors hover:border-[#FFD400]/50 hover:text-white"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD400]" />
              <span>{siteConfig.contact.address}</span>
            </a>
            <a
              href={`tel:${siteConfig.contact.phoneNumber}`}
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#111111]/90 p-3 text-xs text-[#BDBDBD] transition-colors hover:border-[#FFD400]/50 hover:text-white"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#FFD400]" />
              <div>
                <div className="font-bold text-white">Call Store Desk</div>
                <div className="font-mono text-[#FFD400]">
                  {siteConfig.contact.phoneDisplay}
                </div>
              </div>
            </a>
          </div>

          <div className="mt-5 space-y-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Tilt3DCard key={pillar.title} intensity={6}>
                  <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#111111]/90 p-3.5 shadow-lg">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFD400]/15 text-[#FFD400]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-white sm:text-base">
                        {pillar.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#BDBDBD]">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-12">
          <DeveloperContactFooterBlock />
        </div>
      </div>
    </section>
  );
}
