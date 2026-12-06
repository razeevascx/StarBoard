"use client";

import { useState } from "react";
import { Folder, List, Search, Grid, Plus } from "./pika-icons";
import type { Collection, SavedBookmark } from "@/lib/library";
import { BookmarkCard } from "./BookmarkCard";
import { BookmarkForm } from "./BookmarkForm";
import { EditorDialog } from "./EditorDialog";
import { FolderCard } from "./FolderCard";
import { collectionColor } from "@/lib/collection-colors";

export function CollectionView({ collection, bookmarks, collections, subfolders }: Readonly<{ collection: Collection; bookmarks: SavedBookmark[]; collections: Collection[]; subfolders: Collection[] }>) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<3 | 4 | "list">(3);
  const [adding, setAdding] = useState(false);
  const query = search.trim().toLowerCase();
  const filtered = bookmarks.filter((bookmark) => `${bookmark.title} ${bookmark.url} ${bookmark.description ?? ""}`.toLowerCase().includes(query));
  return <>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ctp-surface1/40 pb-4 lg:flex-nowrap">
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 text-lg font-medium text-ctp-text sm:w-auto"><Folder className="size-5 text-ctp-mauve" aria-hidden="true" />{collection.name}</h1>
      <label className="mx-auto flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-[min(24rem,100%)] sm:max-w-md lg:basis-0"><Search className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-subtext0" aria-hidden="true" /><input type="search" aria-label="Search bookmarks in this folder" placeholder="Search bookmarks…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" /></label>
      <div role="group" aria-label="Collection view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1"><button type="button" aria-label="Grid view" aria-pressed={view !== "list"} onClick={() => setView(3)} className={`rounded p-2 ${view !== "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><Grid className="size-4" aria-hidden="true" /></button><button type="button" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button></div>
      <button type="button" onClick={() => setAdding(true)} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-ctp-mauve px-4 text-sm text-ctp-base hover:bg-ctp-lavender [&>svg]:rounded-md [&>svg]:bg-current/10 [&>svg]:p-0.5"><Plus className="size-4" aria-hidden="true" />Add Bookmark</button>
    </div>
    {subfolders.length > 0 && <section aria-label="Subfolders" className="mt-2"><ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{subfolders.map((folder) => <li key={folder.id}><FolderCard href={`/dashboard/collections/${folder.id}`} name={folder.name} description={folder.description} bookmarkCount={folder.bookmarkCount} color={collectionColor(folder.id, folder.color)} /></li>)}</ul></section>}
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === "list" ? "grid-cols-1 sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"}`}>{filtered.map((bookmark) => <BookmarkCard key={bookmark.id} bookmark={bookmark} collections={collections} compact={view === "list"} />)}</ul> : <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{bookmarks.length ? "No bookmarks match your search." : subfolders.length ? "No bookmarks saved directly in this folder." : "No bookmarks in this collection yet."}</p>}
    {adding && <EditorDialog title="Add Bookmark" onClose={() => setAdding(false)}><BookmarkForm collections={collections} defaultCollectionId={collection.id} onSaved={() => setAdding(false)} /></EditorDialog>}
  </>;
}
