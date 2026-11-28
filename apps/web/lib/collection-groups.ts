import type { Collection } from "./library";

export type StoredCollection = Omit<Collection, "memberIds">;

export function groupImportedCollections(rows: StoredCollection[]): Collection[] {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const keyFor = (row: StoredCollection, seen = new Set<string>()): string => {
    if (!row.sourceId || seen.has(row.id)) return row.id;
    const parent = row.parentId ? byId.get(row.parentId) : undefined;
    const path = new Set(seen).add(row.id);
    return JSON.stringify([parent ? keyFor(parent, path) : null, row.sourceId.slice(row.sourceId.indexOf(":") + 1), row.name.trim().toLowerCase()]);
  };
  const groups = new Map<string, Collection>();
  const canonicalIds = new Map<string, string>();
  for (const row of rows) {
    const key = keyFor(row);
    let group = groups.get(key);
    if (!group) {
      group = { ...row, memberIds: [], bookmarkCount: 0 };
      groups.set(key, group);
    }
    group.memberIds.push(row.id);
    group.bookmarkCount += row.bookmarkCount;
    canonicalIds.set(row.id, group.id);
  }
  return [...groups.values()].map((group) => ({
    ...group,
    parentId: group.parentId ? canonicalIds.get(group.parentId) ?? null : null,
  }));
}
