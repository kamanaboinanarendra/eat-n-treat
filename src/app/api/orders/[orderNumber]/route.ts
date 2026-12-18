import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { getAuthorizedOrderReceipt } from "@/services/order.service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const token = request.nextUrl.searchParams.get("token") ?? "";

    const receipt = await getAuthorizedOrderReceipt(orderNumber, token);
    if (!receipt) {
      return apiError("Order receipt not found or unauthorized", 404);
    }

    return apiSuccess(receipt);
  } catch (error) {
    return handleApiError(error);
  }
}
