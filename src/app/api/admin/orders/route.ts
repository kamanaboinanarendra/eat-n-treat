import { NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/admin-guard";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const auth = await guardAdminRequest(request);
    if ("response" in auth) return auth.response;

    const statusParam = request.nextUrl.searchParams.get("status");

    const [orders, totalOrders, pendingOrders, completedOrders, totalProducts] =
      await Promise.all([
        prisma.order.findMany({
          where: statusParam ? { status: statusParam as never } : undefined,
          orderBy: { createdAt: "desc" },
          include: {
            items: true,
          },
          take: 100,
        }),
        prisma.order.count(),
        prisma.order.count({
          where: {
            status: { in: ["PENDING", "CONFIRMED", "PREPARING", "READY"] },
          },
        }),
        prisma.order.count({ where: { status: "COMPLETED" } }),
        prisma.product.count(),
      ]);

    return apiSuccess({
      stats: {
        totalOrders,
        pendingOrders,
        completedOrders,
        totalProducts,
      },
      orders,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
