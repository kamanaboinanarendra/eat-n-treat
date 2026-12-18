import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createOrderSchema } from "@/lib/validation";
import { createWebsiteOrder } from "@/services/order.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`orders:create:${ip}`, 20, 60 * 1000);
    if (!limit.allowed) {
      return apiError(
        `Too many order attempts. Please wait ${limit.retryAfterSeconds}s and try again.`,
        429
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = createOrderSchema.parse(body);
    const order = await createWebsiteOrder(parsed);

    return apiSuccess(order, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
