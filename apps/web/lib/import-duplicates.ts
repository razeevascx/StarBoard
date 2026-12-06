import type { ImportedBookmark } from "./library";

export type DuplicateHandling = "skip" | "replace" | "keep";

export function normalizeBookmarkUrl(value: string) {
  const url = new URL(value);
  url.hash = "";
  return url.href;
}

export function planBookmarkImport(items: ImportedBookmark[], existing: { id: string; url: string }[], mode: DuplicateHandling) {
  const known = new Map(existing.map((item) => [normalizeBookmarkUrl(item.url), item.id]));
  const planned = new Map<string, ImportedBookmark & { targetId: string | null }>();
  for (const item of items) {
    const key = normalizeBookmarkUrl(item.url);
    const targetId = known.get(key) ?? null;
    if (mode === "skip" && (targetId || planned.has(key))) continue;
    planned.set(mode === "keep" ? item.sourceId : key, { ...item, targetId: mode === "replace" ? targetId : null });
  }
  return [...planned.values()];
}
