import { z } from "zod";

export const orderItemInputSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(50, "Maximum 50 per item"),
  variantId: z.string().min(1).nullable().optional(),
  optionIds: z.array(z.string().min(1)).max(10).optional().default([]),
});

export const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)")
    .max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{10,16}$/, "Please enter a valid 10-15 digit mobile number"),
  address: z
    .string()
    .trim()
    .min(6, "Please provide your full delivery address")
    .max(300, "Address is too long"),
  instructions: z
    .string()
    .trim()
    .max(300, "Instructions cannot exceed 300 characters")
    .optional()
    .or(z.literal("")),
  items: z
    .array(orderItemInputSchema)
    .min(1, "Your cart is empty")
    .max(50, "Too many items in a single order"),
  idempotencyKey: z.string().min(8).max(128).optional(),
});

export const whatsappQuoteSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)")
    .max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{10,16}$/, "Please enter a valid 10-15 digit mobile number"),
  address: z
    .string()
    .trim()
    .min(6, "Please provide your full delivery address")
    .max(300),
  instructions: z
    .string()
    .trim()
    .max(300)
    .optional()
    .or(z.literal("")),
  items: z
    .array(orderItemInputSchema)
    .min(1, "Your cart is empty")
    .max(50),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email"),
  password: z.string().min(1, "Password is required").max(200),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "COMPLETED",
    "CANCELLED",
  ]),
});

export const adminProductCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens")
    .min(2)
    .max(120)
    .optional(),
  description: z.string().trim().min(5).max(500),
  image: z.string().trim().min(1).max(300),
  basePriceRupees: z.number().min(1).max(50000),
  requiresVariant: z.boolean().default(false),
  categoryId: z.string().min(1),
  available: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(999).default(99),
  variants: z
    .array(
      z.object({
        variantName: z.string().trim().min(1).max(60),
        priceRupees: z.number().min(1).max(50000),
        available: z.boolean().default(true),
      })
    )
    .optional(),
  options: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        additionalPriceRupees: z.number().min(0).max(5000),
        applicableVariant: z.string().trim().min(1).nullable().optional(),
        available: z.boolean().default(true),
      })
    )
    .optional(),
});

export const adminProductUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(5).max(500).optional(),
  image: z.string().trim().min(1).max(300).optional(),
  basePriceRupees: z.number().min(1).max(50000).optional(),
  categoryId: z.string().min(1).optional(),
  available: z.boolean().optional(),
  displayOrder: z.number().int().min(0).max(999).optional(),
  variants: z
    .array(
      z.object({
        id: z.string().min(1).optional(),
        variantName: z.string().trim().min(1).max(60),
        priceRupees: z.number().min(1).max(50000),
        available: z.boolean().default(true),
      })
    )
    .optional(),
});

export const adminCategoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens")
    .min(2)
    .max(80)
    .optional(),
  image: z.string().trim().min(1).max(300),
  displayOrder: z.number().int().min(0).max(999).default(99),
});

export const adminCategoryUpdateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  image: z.string().trim().min(1).max(300).optional(),
  displayOrder: z.number().int().min(0).max(999).optional(),
});
