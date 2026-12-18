import { NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/admin-guard";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { rupeesToPaise } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { adminProductUpdateSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await guardAdminRequest(request);
    if ("response" in auth) return auth.response;

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON body", 400);
    }

    const parsed = adminProductUpdateSchema.parse(body);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Product not found", 404);
    }

    if (parsed.categoryId) {
      const cat = await prisma.category.findUnique({
        where: { id: parsed.categoryId },
      });
      if (!cat) {
        return apiError("Category not found", 404);
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.variants) {
        for (const variant of parsed.variants) {
          if (variant.id) {
            await tx.productVariant.updateMany({
              where: { id: variant.id, productId: id },
              data: {
                variantName: variant.variantName,
                price: rupeesToPaise(variant.priceRupees),
                available: variant.available,
              },
            });
          } else {
            await tx.productVariant.upsert({
              where: {
                productId_variantName: {
                  productId: id,
                  variantName: variant.variantName,
                },
              },
              update: {
                price: rupeesToPaise(variant.priceRupees),
                available: variant.available,
              },
              create: {
                productId: id,
                variantName: variant.variantName,
                price: rupeesToPaise(variant.priceRupees),
                available: variant.available,
              },
            });
          }
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          ...(parsed.name !== undefined ? { name: parsed.name } : {}),
          ...(parsed.description !== undefined
            ? { description: parsed.description }
            : {}),
          ...(parsed.image !== undefined ? { image: parsed.image } : {}),
          ...(parsed.basePriceRupees !== undefined
            ? { basePrice: rupeesToPaise(parsed.basePriceRupees) }
            : {}),
          ...(parsed.categoryId !== undefined
            ? { categoryId: parsed.categoryId }
            : {}),
          ...(parsed.available !== undefined
            ? { available: parsed.available }
            : {}),
          ...(parsed.displayOrder !== undefined
            ? { displayOrder: parsed.displayOrder }
            : {}),
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          variants: { orderBy: { displayOrder: "asc" } },
          options: { orderBy: { name: "asc" } },
        },
      });
    });

    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await guardAdminRequest(request);
    if ("response" in auth) return auth.response;

    const { id } = await context.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Product not found", 404);
    }

    await prisma.product.delete({ where: { id } });
    return apiSuccess({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
