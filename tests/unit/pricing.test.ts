import { describe, expect, it } from "vitest";
import { isWhatsAppConfigured } from "@/config/site";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "@/data/catalog";
import { formatRupeesFromPaise, rupeesToPaise } from "@/lib/money";
import {
  OrderValidationError,
  resolvePricedOrderLines,
} from "@/lib/pricing";

describe("Catalog Integrity (7 categories, 31 products, exact prices)", () => {
  it("contains exactly 7 categories and 31 products", () => {
    expect(SEED_CATEGORIES).toHaveLength(7);
    expect(SEED_PRODUCTS).toHaveLength(31);

    const byCat = SEED_PRODUCTS.reduce<Record<string, number>>((acc, p) => {
      acc[p.categorySlug] = (acc[p.categorySlug] ?? 0) + 1;
      return acc;
    }, {});

    expect(byCat).toEqual({
      burgers: 5,
      sandwiches: 5,
      "fries-and-momos": 4,
      "brownies-and-chocolate": 4,
      rolls: 4,
      "frozen-items": 3,
      pizza: 6,
    });
  });

  it("enforces exact menu prices in paise for signature items and pizzas", () => {
    const bySlug = new Map(SEED_PRODUCTS.map((p) => [p.slug, p]));
    expect(bySlug.get("veg-burger")?.basePrice).toBe(6000);
    expect(bySlug.get("chicken-cheese-burger")?.basePrice).toBe(9000);
    expect(bySlug.get("chicken-cheese-sandwich")?.basePrice).toBe(10000);
    expect(bySlug.get("french-fries-peri-peri")?.basePrice).toBe(6000);
    expect(bySlug.get("dark-chocolate-bowl")?.basePrice).toBe(12000);
    expect(bySlug.get("veg-fingers")?.basePrice).toBe(5000);

    const paneerPizza = bySlug.get("paneer-pizza");
    expect(paneerPizza?.requiresVariant).toBe(true);
    expect(paneerPizza?.variants).toEqual([
      { variantName: "6 Inches", price: 8000, displayOrder: 1 },
      { variantName: "8 Inches", price: 15000, displayOrder: 2 },
    ]);
  });
});

describe("Money Formatting Helpers", () => {
  it("formats paise accurately into Indian Rupees", () => {
    expect(formatRupeesFromPaise(6000)).toBe("₹60");
    expect(formatRupeesFromPaise(9900)).toBe("₹99");
    expect(formatRupeesFromPaise(15050)).toBe("₹150.50");
    expect(rupeesToPaise(120)).toBe(12000);
  });
});

describe("Server-Side Order Pricing & Validation", () => {
  const mockProducts = new Map([
    [
      "prod_burger",
      {
        id: "prod_burger",
        name: "Veg Burger",
        basePrice: 6000,
        requiresVariant: false,
        available: true,
        variants: [],
        options: [],
      },
    ],
    [
      "prod_pizza",
      {
        id: "prod_pizza",
        name: "Chicken Pizza",
        basePrice: 9000,
        requiresVariant: true,
        available: true,
        variants: [
          { id: "var_6", variantName: "6 Inches", price: 9000, available: true },
          { id: "var_8", variantName: "8 Inches", price: 15000, available: true },
        ],
        options: [
          {
            id: "opt_cheese",
            name: "Extra Cheese",
            additionalPrice: 1000,
            applicableVariant: null,
            available: true,
          },
          {
            id: "opt_parcel",
            name: "6-Inch Parcel Charge",
            additionalPrice: 1000,
            applicableVariant: "6 Inches",
            available: true,
          },
        ],
      },
    ],
    [
      "prod_soldout",
      {
        id: "prod_soldout",
        name: "Sold Out Item",
        basePrice: 5000,
        requiresVariant: false,
        available: false,
        variants: [],
        options: [],
      },
    ],
  ]);

  it("calculates exact server totals for burgers and customized 6-inch pizzas", () => {
    const result = resolvePricedOrderLines(
      [
        { productId: "prod_burger", quantity: 2 },
        {
          productId: "prod_pizza",
          quantity: 1,
          variantId: "var_6",
          optionIds: ["opt_cheese", "opt_parcel"],
        },
      ],
      mockProducts
    );

    // 2 * 60 + (90 + 10 + 10) = 120 + 110 = ₹230 (23000 paise)
    expect(result.totalAmount).toBe(23000);
    expect(result.lines[1].selectedVariant).toBe("6 Inches");
    expect(result.lines[1].unitPrice).toBe(11000);
  });

  it("rejects 6-inch parcel charge when 8-inch pizza is selected", () => {
    expect(() =>
      resolvePricedOrderLines(
        [
          {
            productId: "prod_pizza",
            quantity: 1,
            variantId: "var_8",
            optionIds: ["opt_parcel"],
          },
        ],
        mockProducts
      )
    ).toThrowError(OrderValidationError);
  });

  it("rejects pizza without a selected size", () => {
    expect(() =>
      resolvePricedOrderLines(
        [{ productId: "prod_pizza", quantity: 1 }],
        mockProducts
      )
    ).toThrowError("Please select a size");
  });

  it("rejects negative or zero quantities and unavailable items", () => {
    expect(() =>
      resolvePricedOrderLines(
        [{ productId: "prod_burger", quantity: 0 }],
        mockProducts
      )
    ).toThrowError(OrderValidationError);

    expect(() =>
      resolvePricedOrderLines(
        [{ productId: "prod_soldout", quantity: 1 }],
        mockProducts
      )
    ).toThrowError("currently unavailable");
  });
});

describe("WhatsApp Configuration Guard", () => {
  it("detects placeholder WhatsApp numbers and permits valid numbers", () => {
    expect(isWhatsAppConfigured("919000000000")).toBe(false);
    expect(isWhatsAppConfigured("0000000000")).toBe(false);
    expect(isWhatsAppConfigured("919848012345")).toBe(true);
    expect(isWhatsAppConfigured("918121408208")).toBe(true);
  });
});
