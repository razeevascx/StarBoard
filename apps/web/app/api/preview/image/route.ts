import { auth } from "@clerk/nextjs/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { fetchPreviewImage } from "@/lib/preview";

function corsHeaders(request: Request) {
  const configured = process.env.BOOKMARK_SYNC_ALLOWED_ORIGINS ?? "";
  const allowed = configured.split(",").map((origin) => origin.trim()).filter(Boolean);
  const origin = request.headers.get("origin");
  const sameOrigin = origin === new URL(request.url).origin;
  if (!origin || (!sameOrigin && !allowed.includes(origin))) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Max-Age": "600",
    "Cache-Control": "private, max-age=2592000",
    "Vary": "Origin",
  };
}

export function OPTIONS(request: Request) {
  const headers = corsHeaders(request);
  return headers ? new Response(null, { status: 204, headers }) : new Response(null, { status: 403 });
}

export async function GET(request: Request) {
  const headers = corsHeaders(request);
  if (request.headers.get("origin") && !headers) return new Response("Origin not allowed.", { status: 403 });
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Sign in required." }, { status: 401, headers: headers ?? {} });
  const rate = checkRateLimit(`preview-image:user:${userId}`, 30, 60_000);
  if (!rate.allowed) return Response.json({ error: "Too many preview requests." }, { status: 429, headers: headers ?? {} });
  const pageUrl = new URL(request.url).searchParams.get("url")?.trim() ?? "";
  if (!pageUrl || pageUrl.length > 4096) return Response.json({ error: "A valid URL is required." }, { status: 400, headers: headers ?? {} });
  const image = await fetchPreviewImage(pageUrl);
  if (!image) return new Response(null, { status: 404, headers: headers ?? {} });
  return new Response(image.body, {
    headers: { ...(headers ?? {}), "Content-Type": image.contentType, "X-Content-Type-Options": "nosniff" },
  });
}
