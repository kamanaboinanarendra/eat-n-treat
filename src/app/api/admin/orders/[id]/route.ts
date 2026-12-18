import { NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/admin-guard";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { orderStatusSchema } from "@/lib/validation";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await guardAdminRequest(request);
    if ("response" in auth) return auth.response;

    const { id } = await context.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return apiError("Order not found", 404);
    }
    return apiSuccess(order);
  } catch (error) {
    return handleApiError(error);
  }
}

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

    const parsed = orderStatusSchema.parse(body);

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Order not found", 404);
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status: parsed.status },
      include: { items: true },
    });

    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
