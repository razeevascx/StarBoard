import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { ensureProfile, importBookmarks, listBookmarks, listCollections, type ImportedBookmark, type ImportedFolder } from "@/lib/library";

function corsHeaders(request: Request) {
  const configured = process.env.BOOKMARK_SYNC_ALLOWED_ORIGINS ?? "";
  const allowedOrigins = configured.split(",").map((origin) => origin.trim()).filter(Boolean);
  const origin = request.headers.get("origin");
  const isLocalExtension = process.env.NODE_ENV === "development" &&
    origin !== null && (
      /^chrome-extension:\/\/[a-p]{32}$/.test(origin) ||
      /^(?:moz-extension|safari-web-extension):\/\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(origin)
    );

  const isSameOrigin = origin === new URL(request.url).origin;
  if (!origin || (!isSameOrigin && !isLocalExtension && !allowedOrigins.includes(origin))) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, Cache-Control",
    "Access-Control-Max-Age": "600",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Vary": "Origin",
  };
}


export function OPTIONS(request: Request) {
  const headers = corsHeaders(request);
  if (!headers) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers });
}

export async function GET(request: Request) {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(request);
  if (origin && !headers) return Response.json({ error: "Origin not allowed." }, { status: 403 });

  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Sign in required." }, { status: 401, headers: headers ?? {} });

  const [bookmarks, collections] = await Promise.all([listBookmarks(userId), listCollections(userId)]);
  const byId = new Map(collections.map((collection) => [collection.id, collection]));
  return Response.json({ bookmarks: bookmarks.map((bookmark) => {
    const collectionPath: { id: string; name: string }[] = [];
    const seen = new Set<string>();
    let collection = bookmark.collectionId ? byId.get(bookmark.collectionId) : undefined;
    while (collection && !seen.has(collection.id)) {
      seen.add(collection.id);
      collectionPath.unshift({ id: collection.id, name: collection.name });
      collection = collection.parentId ? byId.get(collection.parentId) : undefined;
    }
    return { ...bookmark, collectionPath };
  }) }, { headers: headers ?? {} });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(request);
  if (origin && !headers) return Response.json({ error: "Origin not allowed." }, { status: 403 });

  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Sign in required." }, { status: 401, headers: headers ?? {} });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400, headers: headers ?? {} });
  }

  const duplicateHandling = (body as { duplicateHandling?: unknown } | null)?.duplicateHandling;
  if (duplicateHandling !== undefined && duplicateHandling !== "skip" && duplicateHandling !== "replace" && duplicateHandling !== "keep") {
    return Response.json({ error: "Invalid duplicate handling option." }, { status: 400, headers: headers ?? {} });
  }
  const items = (body as { bookmarks?: unknown } | null)?.bookmarks;
  const folders = (body as { folders?: unknown } | null)?.folders ?? [];
  if (!Array.isArray(folders) || folders.length > 500 || folders.some((folder) =>
    !folder || typeof folder !== "object" ||
    typeof folder.sourceId !== "string" || !folder.sourceId || folder.sourceId.length > 200 ||
    typeof folder.name !== "string" || !folder.name.trim() || folder.name.length > 120 ||
    (folder.parentSourceId !== null && (typeof folder.parentSourceId !== "string" ||
      !folder.parentSourceId || folder.parentSourceId.length > 200 || folder.parentSourceId === folder.sourceId))
  ) || new Set(folders.map((folder) => folder.sourceId)).size !== folders.length) {
    return Response.json({ error: "Invalid folder batch." }, { status: 400, headers: headers ?? {} });
  }
  if (!Array.isArray(items) || items.length > 500 || items.some((item) => {
    if (!item || typeof item !== "object") return true;
    try {
      const url = new URL(item.url);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return true;
    } catch { return true; }
    const folderSourceId = item.folderSourceId ?? null;
    const folderName = item.folderName ?? null;
    const validFolder = (folderSourceId === null && folderName === null) ||
      (typeof folderSourceId === "string" && folderSourceId.length > 0 && folderSourceId.length <= 200 &&
        typeof folderName === "string" && folderName.length > 0 && folderName.length <= 120);
    return !validFolder ||
      typeof item.sourceId !== "string" || !item.sourceId || item.sourceId.length > 200 ||
      typeof item.title !== "string" || item.title.length > 500 ||
      typeof item.url !== "string" || item.url.length > 4096 ||
      !/^https?:\/\//i.test(item.url);
  })) {
    return Response.json({ error: "Invalid bookmark batch." }, { status: 400, headers: headers ?? {} });
  }

  const user = await currentUser();
  await ensureProfile({
    clerkUserId: userId,
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    displayName: user?.fullName ?? user?.username ?? null,
  });
  const imported = await importBookmarks(userId, (items as ImportedBookmark[]).map((item) => ({
    ...item,
    folderSourceId: item.folderSourceId ?? null,
    folderName: item.folderName ?? null,
  })), folders as ImportedFolder[], duplicateHandling);
  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/bookmarks");
  revalidatePath("/dashboard/collections");
  return Response.json({ imported }, { headers: headers ?? {} });
}
