import { NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/admin-guard";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { adminCategoryUpdateSchema } from "@/lib/validation";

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

    const parsed = adminCategoryUpdateSchema.parse(body);
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Category not found", 404);
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(parsed.image !== undefined ? { image: parsed.image } : {}),
        ...(parsed.displayOrder !== undefined
          ? { displayOrder: parsed.displayOrder }
          : {}),
      },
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
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) {
      return apiError("Category not found", 404);
    }

    if (existing._count.products > 0) {
      return apiError(
        `Cannot delete "${existing.name}" while ${existing._count.products} product(s) belong to it. Reassign or delete those products first.`,
        409
      );
    }

    await prisma.category.delete({ where: { id } });
    return apiSuccess({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
