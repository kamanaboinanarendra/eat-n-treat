export interface SiteConfig {
  brandName: string;
  tagline: string;
  description: string;
  contact: {
    whatsappNumber: string;
    whatsappDisplay: string;
    phoneNumber: string;
    phoneDisplay: string;
    email: string;
    address: string;
    cityStateCountry: string;
    googleMapsUrl: string;
  };
  deliveryPlatforms: {
    zomatoUrl: string;
    swiggyUrl: string;
  };
  developer: {
    name: string;
    email: string;
    phoneNumber: string;
    phoneDisplay: string;
    whatsappNumber: string;
  };
  social: {
    instagram: string | null;
    facebook: string | null;
    youtube: string | null;
  };
  currency: {
    code: string;
    symbol: string;
    locale: string;
  };
}

/**
 * Central public site & contact configuration.
 */
export const siteConfig: SiteConfig = {
  brandName: "Eat N Treat",
  tagline: "You Eat, We Treat.",
  description:
    "Premium gourmet burgers, stone-baked pizzas, crispy fries, momos, kathi rolls, and molten chocolate brownies crafted fresh to order in Guntur.",
  contact: {
    whatsappNumber: "918121408208",
    whatsappDisplay: "+91 8121408208",
    phoneNumber: "+918121408208",
    phoneDisplay: "+91 8121408208",
    email: "hello@eatntreat.example",
    address:
      "Eat N Treat, Srinagar 5th line, 4th Ln, opposite Donka road, Guntur, Andhra Pradesh 522002",
    cityStateCountry: "Srinagar, Guntur, Andhra Pradesh 522002",
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Eat+N+Treat%2C+Srinagar+5th+line%2C+4th+Ln%2C+opposite+Donka+road%2C+Guntur%2C+Andhra+Pradesh+522002",
  },
  deliveryPlatforms: {
    zomatoUrl: "https://www.zomato.com/guntur/eat-n-treat-2-amaravathi-road/order",
    swiggyUrl:
      "https://www.swiggy.com/city/guntur/eat-n-treat-lakshmipuram-rest1395133?utm_source=GooglePlaceOrder&utm_campaign=GoogleMap&is_retargeting=true&media_source=GooglePlaceOrder",
  },
  developer: {
    name: "K.Narendra",
    email: "kamanaboinanarendra@gmail.com",
    phoneNumber: "+917032559926",
    phoneDisplay: "+91 7032559926",
    whatsappNumber: "917032559926",
  },
  social: {
    instagram: "https://www.instagram.com/eat_n_treat_guntur?dmpr=cnByaHE0dW11Y2Y=",
    facebook: null,
    youtube: null,
  },
  currency: {
    code: "INR",
    symbol: "₹",
    locale: "en-IN",
  },
};

const PLACEHOLDER_WHATSAPP_NUMBERS = new Set([
  "919000000000",
  "9000000000",
  "0000000000",
  "910000000000",
  "",
]);

/**
 * Returns true only when a non-placeholder WhatsApp number is configured.
 */
export function isWhatsAppConfigured(number: string = siteConfig.contact.whatsappNumber): boolean {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return false;
  if (PLACEHOLDER_WHATSAPP_NUMBERS.has(digits)) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

export function isPhoneConfigured(number: string = siteConfig.contact.phoneNumber): boolean {
  const digits = number.replace(/\D/g, "");
  return !PLACEHOLDER_WHATSAPP_NUMBERS.has(digits) && digits.length >= 10;
}

export function isEmailConfigured(email: string = siteConfig.contact.email): boolean {
  return Boolean(email) && !email.endsWith(".example");
}
