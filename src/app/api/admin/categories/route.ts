import { NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/admin-guard";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { adminCategoryCreateSchema } from "@/lib/validation";
import { getAllCategories } from "@/services/menu.service";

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

    const categories = await getAllCategories();
    return apiSuccess(categories);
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

    const parsed = adminCategoryCreateSchema.parse(body);
    const slug = parsed.slug || slugify(parsed.name);

    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return apiError(`A category with slug "${slug}" already exists.`, 409);
    }

    const created = await prisma.category.create({
      data: {
        name: parsed.name,
        slug,
        image: parsed.image,
        displayOrder: parsed.displayOrder,
      },
    });

    return apiSuccess(created, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
