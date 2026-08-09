import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ipRequestCounts = new Map<string, { count: number; resetTime: number }>();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 120;

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api")) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const now = Date.now();

    const record = ipRequestCounts.get(ip);

    if (!record || now > record.resetTime) {
      ipRequestCounts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    } else {
      record.count += 1;
      if (record.count > MAX_REQUESTS_PER_WINDOW) {
        return NextResponse.json(
          { error: "Too many requests. Please try again later." },
          { status: 429 }
        );
      }
    }

    if (ipRequestCounts.size > 10000) {
      for (const [key, value] of ipRequestCounts.entries()) {
        if (now > value.resetTime) {
          ipRequestCounts.delete(key);
        }
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
