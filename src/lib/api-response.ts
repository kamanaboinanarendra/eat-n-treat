import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { OrderValidationError } from "@/lib/pricing";

export function apiSuccess<T>(data: T, status = 200, headers?: HeadersInit) {
  return NextResponse.json({ ok: true, data }, { status, headers });
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      ok: false,
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return apiError(
      error.issues[0]?.message ?? "Invalid request payload",
      400,
      error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  if (error instanceof OrderValidationError) {
    return apiError(error.message, error.statusCode);
  }

  console.error("API error:", error);
  return apiError("An unexpected server error occurred. Please try again.", 500);
}
