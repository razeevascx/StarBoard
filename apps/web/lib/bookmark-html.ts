import type { ImportedBookmark, ImportedFolder } from "./library";

export async function parseBookmarkHtml(html: string) {
  // A detached template keeps scripts and external resources inert. Never mount it.
  const template = document.createElement("template");
  template.innerHTML = html;
  if (!template.content.querySelector("dl")) throw new Error("Choose a browser bookmark export in HTML format.");
  const folders: ImportedFolder[] = [];
  const bookmarks = new Map<string, ImportedBookmark>();
  const folderLists = new Map<Element, ImportedFolder>();
  let skipped = 0;
  async function sourceId(value: string) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return `html:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }
  for (const element of template.content.querySelectorAll("h3, a[href]")) {
    const parent = element.closest("dl");
    const folder = parent ? folderLists.get(parent) : undefined;
    if (element.tagName === "H3") {
      const list = element.nextElementSibling?.tagName === "DL" ? element.nextElementSibling : element.parentElement?.querySelector(":scope > dl");
      if (!list) continue;
      const name = (element.textContent?.trim() || "Untitled folder").slice(0, 120);
      const entry = { name, sourceId: await sourceId(JSON.stringify([folder?.sourceId, name])), parentSourceId: folder?.sourceId ?? null };
      folderLists.set(list, entry);
      if (!folders.some((item) => item.sourceId === entry.sourceId)) folders.push(entry);
      continue;
    }
    let url: URL;
    try { url = new URL(element.getAttribute("href") ?? ""); } catch { skipped++; continue; }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.href.length > 4096) { skipped++; continue; }
    const id = await sourceId(JSON.stringify([folder?.sourceId, url.href]));
    bookmarks.set(id, { sourceId: id, url: url.href, title: (element.textContent?.trim() || url.hostname).slice(0, 500), folderSourceId: folder?.sourceId ?? null, folderName: folder?.name ?? null });
  }
  if (!bookmarks.size) throw new Error("No HTTP or HTTPS bookmarks found in this file.");
  return { bookmarks: [...bookmarks.values()], folders, skipped };
}
