import { NextRequest, NextResponse } from "next/server";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminAuthConfigured,
  verifyAdminCredentials,
  verifySameOrigin,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return apiError("Invalid request origin", 403);
    }

    if (!isAdminAuthConfigured()) {
      return apiError(
        "Admin authentication is not configured on the server. Set AUTH_SECRET, ADMIN_EMAIL, and ADMIN_PASSWORD_HASH.",
        503
      );
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`admin:login:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return apiError(
        `Too many login attempts. Try again in ${limit.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON body", 400);
    }

    const parsed = adminLoginSchema.parse(body);
    const valid = await verifyAdminCredentials(parsed.email, parsed.password);
    if (!valid) {
      return apiError("Invalid email or password", 401);
    }

    const token = await createAdminSessionToken(parsed.email.trim().toLowerCase());
    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";
    const response = NextResponse.json({
      ok: true,
      data: { email: parsed.email.trim().toLowerCase() },
    });
    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions(isHttps));
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET() {
  return apiSuccess({ configured: isAdminAuthConfigured() });
}
