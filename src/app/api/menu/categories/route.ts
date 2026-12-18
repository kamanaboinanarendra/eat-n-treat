import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getAllCategories } from "@/services/menu.service";

export const revalidate = 60;

export async function GET() {
  try {
    const categories = await getAllCategories();
    return apiSuccess(categories, 200, {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
