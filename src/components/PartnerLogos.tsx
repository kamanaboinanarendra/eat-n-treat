import React from "react";
import { siteConfig } from "@/config/site";

export function ZomatoLogoIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="24" height="24" rx="5.5" fill="#E23744" />
      <path
        d="M6.5 7.5H17.5L8.2 16.5H17.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SwiggyLogoIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="24" height="24" rx="5.5" fill="#FC8019" />
      <path
        d="M12 4.5C8.96 4.5 6.5 6.96 6.5 10C6.5 13.7 12 19.5 12 19.5C12 19.5 17.5 13.7 17.5 10C17.5 6.96 15.04 4.5 12 4.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M12 7.4C10.56 7.4 9.4 8.56 9.4 10C9.4 11.44 10.56 12.6 12 12.6C13.44 12.6 14.6 11.44 14.6 10"
        stroke="#FC8019"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WhatsAppLogoIcon({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="24" height="24" rx="6" fill="#25D366" />
      <path
        d="M12 5.2C8.25 5.2 5.2 8.22 5.2 11.95C5.2 13.25 5.57 14.47 6.22 15.5L5.35 18.7L8.65 17.85C9.64 18.4 10.78 18.72 12 18.72C15.75 18.72 18.8 15.7 18.8 11.95C18.8 8.22 15.75 5.2 12 5.2Z"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 9.3C9.43 8.95 9.25 8.94 9.08 8.94H8.64C8.48 8.94 8.23 9 8.02 9.23C7.81 9.46 7.22 10.01 7.22 11.13C7.22 12.25 8.04 13.34 8.15 13.49C8.27 13.64 9.73 16 12.04 16.92C13.97 17.68 14.36 17.53 14.78 17.49C15.2 17.45 16.13 16.94 16.32 16.41C16.51 15.88 16.51 15.43 16.45 15.33C16.39 15.24 16.24 15.18 16.01 15.07C15.78 14.95 14.66 14.4 14.45 14.33C14.24 14.25 14.09 14.21 13.94 14.44C13.79 14.67 13.35 15.18 13.21 15.33C13.08 15.48 12.95 15.5 12.72 15.39C12.49 15.27 11.75 15.03 10.88 14.25C10.2 13.64 9.74 12.89 9.61 12.66C9.48 12.43 9.59 12.31 9.71 12.19C9.81 12.09 9.94 11.92 10.05 11.79C10.17 11.66 10.2 11.56 10.28 11.41C10.36 11.26 10.32 11.12 10.26 11.01C10.2 10.9 9.76 9.78 9.6 9.3Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function InstagramLogoIcon({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="ig-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="45%" stopColor="#DD2A7B" />
          <stop offset="75%" stopColor="#8134AF" />
          <stop offset="100%" stopColor="#515BD4" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
      <rect
        x="5.2"
        y="5.2"
        width="13.6"
        height="13.6"
        rx="4"
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="16.2" cy="7.8" r="1" fill="#FFFFFF" />
    </svg>
  );
}

export function getShopWhatsAppOrderUrl(): string {
  const digits = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  const message = "Hi Eat N Treat, I would like to place an order.";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function PartnerOrderLinks({
  compact = false,
  size = "md",
}: {
  compact?: boolean;
  size?: "xs" | "md";
}) {
  const waUrl = getShopWhatsAppOrderUrl();
  const btnHeight = size === "xs" ? "h-7 px-1.5" : "h-9 px-2.5";
  const iconSize = size === "xs" ? "h-3.5 w-3.5" : "h-4.5 w-4.5";

  return (
    <div className={`flex items-center ${size === "xs" ? "gap-1" : "gap-1.5"}`}>
      <a
        href={siteConfig.deliveryPlatforms.zomatoUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="partner-link-zomato"
        aria-label="Order Eat N Treat on Zomato"
        className={`inline-flex ${btnHeight} items-center gap-1.5 rounded-lg border border-[#E23744]/70 bg-[#E23744] text-xs font-extrabold tracking-wide text-white shadow-[0_0_18px_rgba(226,55,68,0.35)] transition-all hover:scale-[1.03] hover:bg-[#cb2b37] hover:shadow-[0_0_24px_rgba(226,55,68,0.55)]`}
      >
        <ZomatoLogoIcon className={`${iconSize} shrink-0 rounded-sm ring-1 ring-white/40`} />
        {!compact && <span>Zomato</span>}
      </a>

      <a
        href={siteConfig.deliveryPlatforms.swiggyUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="partner-link-swiggy"
        aria-label="Order Eat N Treat on Swiggy"
        className={`inline-flex ${btnHeight} items-center gap-1.5 rounded-lg border border-[#FC8019]/70 bg-[#FC8019] text-xs font-extrabold tracking-wide text-white shadow-[0_0_18px_rgba(252,128,25,0.35)] transition-all hover:scale-[1.03] hover:bg-[#e8700e] hover:shadow-[0_0_24px_rgba(252,128,25,0.55)]`}
      >
        <SwiggyLogoIcon className={`${iconSize} shrink-0 rounded-sm ring-1 ring-white/40`} />
        {!compact && <span>Swiggy</span>}
      </a>

      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="partner-link-whatsapp"
        aria-label="Order Eat N Treat on WhatsApp"
        className={`inline-flex ${btnHeight} items-center gap-1.5 rounded-lg border border-[#25D366]/70 bg-[#25D366] text-xs font-extrabold tracking-wide text-[#050505] shadow-[0_0_18px_rgba(37,211,102,0.35)] transition-all hover:scale-[1.03] hover:bg-[#20bd5a] hover:shadow-[0_0_24px_rgba(37,211,102,0.55)]`}
      >
        <WhatsAppLogoIcon className={`${iconSize} shrink-0 rounded-sm ring-1 ring-black/15`} />
        {!compact && <span>WhatsApp</span>}
      </a>

      {siteConfig.social.instagram && (
        <a
          href={siteConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="partner-link-instagram"
          aria-label="Follow Eat N Treat on Instagram"
          className={`inline-flex ${btnHeight} items-center gap-1.5 rounded-lg border border-[#DD2A7B]/60 bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-xs font-extrabold tracking-wide text-white shadow-[0_0_18px_rgba(221,42,123,0.35)] transition-all hover:scale-[1.03] hover:shadow-[0_0_24px_rgba(221,42,123,0.55)]`}
        >
          <InstagramLogoIcon className={`${iconSize} shrink-0 rounded-sm ring-1 ring-white/40`} />
          {!compact && <span>Instagram</span>}
        </a>
      )}
    </div>
  );
}
