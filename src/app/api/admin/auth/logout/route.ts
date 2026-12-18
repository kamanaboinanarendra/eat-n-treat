import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api-response";
import { ADMIN_COOKIE_NAME, verifySameOrigin } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return apiError("Invalid request origin", 403);
  }

  const response = NextResponse.json({ ok: true, data: { loggedOut: true } });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
