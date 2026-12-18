import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { getProductBySlug } from "@/services/menu.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);
    if (!product) {
      return apiError("Product not found", 404);
    }
    return apiSuccess(product);
  } catch (error) {
    return handleApiError(error);
  }
}
