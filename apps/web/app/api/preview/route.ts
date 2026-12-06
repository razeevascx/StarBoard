import { checkRateLimit } from "@/lib/rate-limit";
import { fetchSitePreview } from "@/lib/preview";
import { auth } from "@clerk/nextjs/server";

function corsHeaders(request: Request) {
  const configured = process.env.BOOKMARK_SYNC_ALLOWED_ORIGINS ?? "";
  const allowedOrigins = configured.split(",").map((origin) => origin.trim()).filter(Boolean);
  const origin = request.headers.get("origin");
  const isLocalExtension = process.env.NODE_ENV === "development" && origin !== null && (
    /^chrome-extension:\/\/[a-p]{32}$/.test(origin) ||
    /^(?:moz-extension|safari-web-extension):\/\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(origin)
  );
  const isSameOrigin = origin === new URL(request.url).origin;
  if (!origin || (!isSameOrigin && !isLocalExtension && !allowedOrigins.includes(origin))) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Max-Age": "600",
    "Cache-Control": "private, max-age=300",
    "Vary": "Origin",
  };
}

export function OPTIONS(request: Request) {
  const headers = corsHeaders(request);
  return headers ? new Response(null, { status: 204, headers }) : new Response(null, { status: 403 });
}

export async function GET(request: Request) {
  const headers = corsHeaders(request);
  if (request.headers.get("origin") && !headers) {
    return Response.json({ error: "Origin not allowed." }, { status: 403 });
  }

  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Sign in required." }, { status: 401, headers: headers ?? {} });
  }

  const rate = checkRateLimit(`preview:user:${userId}`, 30, 60_000);
  if (!rate.allowed) {
    return Response.json({ error: "Too many preview requests." }, {
      status: 429,
      headers: { ...(headers ?? {}), "Retry-After": String(rate.retryAfter) },
    });
  }

  const value = new URL(request.url).searchParams.get("url")?.trim() ?? "";
  if (!value || value.length > 4096) {
    return Response.json({ error: "A valid URL is required." }, { status: 400, headers: headers ?? {} });
  }

  const preview = await fetchSitePreview(value);
  return Response.json(preview, { headers: headers ?? {} });
}
