import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit } from "./lib/rate-limit";

export default clerkMiddleware(async (auth, request: NextRequest) => {
  if (!request.nextUrl.pathname.startsWith("/api/")) return NextResponse.next();

  // 1. Await auth() to get the session details safely
  const session = await auth();
  const userId = session.userId;

  // 2. Fall back to IP tracking if the user is unauthenticated
  const ip =
    request.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const identifier = userId ? `user:${userId}` : `ip:${ip}`;

  const isBookmarkPreview =
    request.method === "GET" &&
    /^\/api\/bookmarks\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\/preview$/i.test(request.nextUrl.pathname);
  const rate = checkRateLimit(`api-limit:${identifier}`, isBookmarkPreview ? 120 : 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please retry shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfter) } },
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};
