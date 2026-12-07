import type { NextRequest } from "next/server";
import { querySQLiteRAG } from "@/lib/rag-sqlite-store";

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const requestWindows = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  if (requestWindows.size > 500) {
    for (const [k, v] of requestWindows) {
      if (v.resetAt <= now) requestWindows.delete(k);
    }
  }
  const existing = requestWindows.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    requestWindows.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  existing.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local";

  if (!checkRateLimit(clientIp)) {
    return Response.json(
      {
        error:
          "Rate limit exceeded (max 30 queries per minute). Please wait before sending another query.",
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const query =
    typeof body === "object" &&
    body !== null &&
    "query" in body &&
    typeof (body as { query: unknown }).query === "string"
      ? (body as { query: string }).query.trim()
      : "";

  if (!query) {
    return Response.json(
      { error: "A non-empty query string is required." },
      { status: 400 },
    );
  }

  if (query.length > 500) {
    return Response.json(
      { error: "Query exceeds maximum length of 500 characters." },
      { status: 400 },
    );
  }

  const answer = await querySQLiteRAG(query);
  return Response.json(answer);
}
