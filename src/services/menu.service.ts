import { prisma } from "@/lib/prisma";
import { CategoryDTO, ProductDTO } from "@/types/menu";

const CATEGORY_ALIASES: Record<string, string> = {
  burger: "burgers",
  burgers: "burgers",
  sandwich: "sandwiches",
  sandwiches: "sandwiches",
  fries: "fries-and-momos",
  momos: "fries-and-momos",
  "fries-and-momos": "fries-and-momos",
  "french-fries-and-momos": "fries-and-momos",
  brownie: "brownies-and-chocolate",
  brownies: "brownies-and-chocolate",
  chocolate: "brownies-and-chocolate",
  "brownies-and-chocolate": "brownies-and-chocolate",
  roll: "rolls",
  rolls: "rolls",
  frozen: "frozen-items",
  "frozen-items": "frozen-items",
  pizza: "pizza",
  pizzas: "pizza",
};

export function normalizeCategorySlug(input: string): string {
  const cleaned = input.trim().toLowerCase();
  return CATEGORY_ALIASES[cleaned] ?? cleaned;
}

export async function getAllCategories(): Promise<CategoryDTO[]> {
  const categories = await prisma.category.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    image: cat.image,
    displayOrder: cat.displayOrder,
    productCount: cat._count.products,
  }));
}

export async function getMenuProducts(options?: {
  categorySlug?: string;
  includeUnavailable?: boolean;
}): Promise<ProductDTO[]> {
  const normalizedSlug = options?.categorySlug
    ? normalizeCategorySlug(options.categorySlug)
    : undefined;

  const products = await prisma.product.findMany({
    where: {
      ...(options?.includeUnavailable ? {} : { available: true }),
      ...(normalizedSlug ? { category: { slug: normalizedSlug } } : {}),
    },
    orderBy: [
      { category: { displayOrder: "asc" } },
      { displayOrder: "asc" },
      { name: "asc" },
    ],
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      variants: {
        where: options?.includeUnavailable ? {} : { available: true },
        orderBy: { displayOrder: "asc" },
      },
      options: {
        where: options?.includeUnavailable ? {} : { available: true },
        orderBy: { name: "asc" },
      },
    },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    image: p.image,
    basePrice: p.basePrice,
    requiresVariant: p.requiresVariant,
    categoryId: p.categoryId,
    category: p.category,
    available: p.available,
    displayOrder: p.displayOrder,
    variants: p.variants,
    options: p.options,
  }));
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      variants: {
        where: { available: true },
        orderBy: { displayOrder: "asc" },
      },
      options: {
        where: { available: true },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!p) return null;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    image: p.image,
    basePrice: p.basePrice,
    requiresVariant: p.requiresVariant,
    categoryId: p.categoryId,
    category: p.category,
    available: p.available,
    displayOrder: p.displayOrder,
    variants: p.variants,
    options: p.options,
  };
}
