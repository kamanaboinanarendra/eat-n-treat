import { NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/admin-guard";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { rupeesToPaise } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { adminProductCreateSchema } from "@/lib/validation";
import { getMenuProducts } from "@/services/menu.service";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: NextRequest) {
  try {
    const auth = await guardAdminRequest(request);
    if ("response" in auth) return auth.response;

    const products = await getMenuProducts({ includeUnavailable: true });
    return apiSuccess(products);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await guardAdminRequest(request);
    if ("response" in auth) return auth.response;

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON body", 400);
    }

    const parsed = adminProductCreateSchema.parse(body);
    const category = await prisma.category.findUnique({
      where: { id: parsed.categoryId },
    });
    if (!category) {
      return apiError("Selected category not found", 404);
    }

    const slug = parsed.slug || slugify(parsed.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      return apiError(`A product with slug "${slug}" already exists.`, 409);
    }

    const created = await prisma.product.create({
      data: {
        name: parsed.name,
        slug,
        description: parsed.description,
        image: parsed.image,
        basePrice: rupeesToPaise(parsed.basePriceRupees),
        requiresVariant: parsed.requiresVariant,
        categoryId: parsed.categoryId,
        available: parsed.available,
        displayOrder: parsed.displayOrder,
        variants: parsed.variants?.length
          ? {
              create: parsed.variants.map((v, idx) => ({
                variantName: v.variantName,
                price: rupeesToPaise(v.priceRupees),
                available: v.available,
                displayOrder: idx + 1,
              })),
            }
          : undefined,
        options: parsed.options?.length
          ? {
              create: parsed.options.map((o) => ({
                name: o.name,
                additionalPrice: rupeesToPaise(o.additionalPriceRupees),
                applicableVariant: o.applicableVariant ?? null,
                available: o.available,
              })),
            }
          : undefined,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        variants: { orderBy: { displayOrder: "asc" } },
        options: { orderBy: { name: "asc" } },
      },
    });

    return apiSuccess(created, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
