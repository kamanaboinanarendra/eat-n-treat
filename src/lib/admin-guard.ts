import { NextRequest } from "next/server";
import { apiError } from "@/lib/api-response";
import {
  AdminSessionPayload,
  requireAdminFromRequest,
  verifySameOrigin,
} from "@/lib/auth";

export async function guardAdminRequest(
  request: NextRequest
): Promise<{ session: AdminSessionPayload } | { response: ReturnType<typeof apiError> }> {
  if (!verifySameOrigin(request)) {
    return { response: apiError("Invalid request origin", 403) };
  }

  const session = await requireAdminFromRequest(request);
  if (!session) {
    return { response: apiError("Unauthorized", 401) };
  }

  return { session };
}
