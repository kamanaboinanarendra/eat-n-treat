import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { whatsappQuoteSchema } from "@/lib/validation";
import { generateWhatsAppQuote } from "@/services/order.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`orders:whatsapp:${ip}`, 30, 60 * 1000);
    if (!limit.allowed) {
      return apiError(
        `Too many requests. Please wait ${limit.retryAfterSeconds}s and try again.`,
        429
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = whatsappQuoteSchema.parse(body);
    const quote = await generateWhatsAppQuote(parsed);

    return apiSuccess(quote, 200);
  } catch (error) {
    return handleApiError(error);
  }
}
