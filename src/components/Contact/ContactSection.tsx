import React from "react";
import { ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { DeveloperContactFooterBlock } from "@/components/Footer/DeveloperContactModal";
import {
  InstagramLogoIcon,
  SwiggyLogoIcon,
  ZomatoLogoIcon,
} from "@/components/PartnerLogos";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { siteConfig } from "@/config/site";

export function ContactSection() {
  const waDigits = siteConfig.contact.whatsappNumber.replace(/\D/g, "");

  return (
    <section
      id="contact"
      className="flex min-h-full items-center bg-transparent pb-16 pt-6 sm:py-12"
    >
      <div className="mx-auto w-full max-w-7xl px-3.5 sm:px-6 lg:px-8">
        <div>
          <span className="inline-flex items-center rounded-md border border-[#FFD400]/30 bg-[#FFD400]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#FFD400]">
            Contact Us
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
            Visit or Reach{" "}
            <span className="text-[#FFD400]">{siteConfig.brandName}</span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD] sm:text-base">
            Tap any card below to open our exact shop location in Google Maps,
            call us directly, message us on WhatsApp, or order via our partner
            apps.
          </p>
        </div>

        {/* Exact 4 Contact Cards in 3D */}
        <div
          data-testid="contact-options-grid"
          className="mt-5 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
        >
          {/* 1. Google Maps Location */}
          <Tilt3DCard intensity={10}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111111]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] sm:p-6">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFD400]/15 text-[#FFD400] ring-1 ring-[#FFD400]/30 sm:h-12 sm:w-12">
                  <MapPin className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-white sm:mt-4 sm:text-lg">
                  Google Maps
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#BDBDBD]">
                  {siteConfig.contact.address}
                </p>
              </div>

              <a
                href={siteConfig.contact.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-google-maps"
                className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-4 text-xs font-extrabold text-[#050505] shadow-[0_0_20px_rgba(255,212,0,0.28)] transition-all hover:bg-[#FFC000] sm:mt-6"
              >
                <MapPin className="h-4 w-4" />
                <span>Open Shop in Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </Tilt3DCard>

          {/* 2. Direct Phone Call */}
          <Tilt3DCard intensity={10}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111111]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] sm:p-6">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFD400]/15 text-[#FFD400] ring-1 ring-[#FFD400]/30 sm:h-12 sm:w-12">
                  <Phone className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-white sm:mt-4 sm:text-lg">
                  Phone Call
                </h3>
                <p className="mt-1.5 font-mono text-base font-bold text-white">
                  {siteConfig.contact.phoneDisplay}
                </p>
                <p className="mt-1 text-xs text-[#BDBDBD]">
                  Tap below to launch your phone dialer directly.
                </p>
              </div>

              <a
                href={`tel:${siteConfig.contact.phoneNumber}`}
                data-testid="contact-phone-link"
                className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#FFD400] bg-[#FFD400]/10 px-4 text-xs font-extrabold text-[#FFD400] transition-all hover:bg-[#FFD400] hover:text-[#050505] sm:mt-6"
              >
                <Phone className="h-4 w-4" />
                <span>Call {siteConfig.contact.phoneDisplay}</span>
              </a>
            </div>
          </Tilt3DCard>

          {/* 3. Direct WhatsApp Chat */}
          <Tilt3DCard intensity={10}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111111]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] sm:p-6">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#25D366] ring-1 ring-[#25D366]/30 sm:h-12 sm:w-12">
                  <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-white sm:mt-4 sm:text-lg">
                  WhatsApp
                </h3>
                <p className="mt-1.5 font-mono text-base font-bold text-white">
                  {siteConfig.contact.whatsappDisplay}
                </p>
                <p className="mt-1 text-xs text-[#BDBDBD]">
                  Tap below to open WhatsApp chat with Eat N Treat.
                </p>
              </div>

              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-whatsapp-link"
                className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-xs font-extrabold text-[#050505] shadow-[0_0_20px_rgba(37,211,102,0.28)] transition-all hover:bg-[#20bd5a] sm:mt-6"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Open WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </Tilt3DCard>

          {/* 4. Online Partners & Instagram */}
          <Tilt3DCard intensity={10}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#111111]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] sm:p-6">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Order & Follow
                </h3>
                <p className="mt-1 text-xs text-[#BDBDBD]">
                  Order from our delivery partners or follow us on Instagram.
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                <a
                  href={siteConfig.deliveryPlatforms.zomatoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center justify-between rounded-xl bg-[#E23744] px-3.5 text-xs font-extrabold text-white transition-transform hover:scale-[1.02]"
                >
                  <span className="flex items-center gap-2">
                    <ZomatoLogoIcon className="h-4.5 w-4.5" />
                    <span>Zomato</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <a
                  href={siteConfig.deliveryPlatforms.swiggyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center justify-between rounded-xl bg-[#FC8019] px-3.5 text-xs font-extrabold text-white transition-transform hover:scale-[1.02]"
                >
                  <span className="flex items-center gap-2">
                    <SwiggyLogoIcon className="h-4.5 w-4.5" />
                    <span>Swiggy</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {siteConfig.social.instagram && (
                  <a
                    href={siteConfig.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 items-center justify-between rounded-xl bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] px-3.5 text-xs font-extrabold text-white transition-transform hover:scale-[1.02]"
                  >
                    <span className="flex items-center gap-2">
                      <InstagramLogoIcon className="h-4.5 w-4.5" />
                      <span>Instagram</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </Tilt3DCard>
        </div>

        <DeveloperContactFooterBlock />
      </div>
    </section>
  );
}
