import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { requireAdminFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await requireAdminFromRequest(request);
  if (!session) {
    return apiError("Unauthorized", 401);
  }
  return apiSuccess(session);
}
