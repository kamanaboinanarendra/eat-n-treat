import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getMenuProducts } from "@/services/menu.service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const category = request.nextUrl.searchParams.get("category") ?? undefined;
    const products = await getMenuProducts({
      categorySlug: category || undefined,
    });
    return apiSuccess(products, 200, {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
