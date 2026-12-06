"use client";

import { useState, useTransition } from "react";
import { Popover } from "radix-ui";
import { useRouter } from "next/navigation";
import { deleteBookmarkAction, updateBookmarkAction } from "@/app/dashboard/bookmarks/actions";
import { toast } from "@/components/hangry-ui/components/toast";
import { Bookmark, List, Plus, Search } from "lucide-react";
import type { Collection, SavedBookmark } from "@/lib/library";
import { BookmarkCard } from "./BookmarkCard";
import { BookmarkForm } from "./BookmarkForm";
import { EditorDialog } from "./EditorDialog";

export function BookmarksView({ bookmarks, collections }: { bookmarks: SavedBookmark[]; collections: Collection[] }) {
  const router = useRouter();
  const [actionPending, startAction] = useTransition();
  const [choosingCollection, setChoosingCollection] = useState(false);
  const [targetCollection, setTargetCollection] = useState("");
  const runAction = (action: "collection" | "trash") => {
    const items = bookmarks.filter((item) => selected.has(item.id));
    startAction(async () => {
      let completed = 0;
      try {
        for (const item of items) {
          const data = new FormData();
          data.set("title", item.title);
          data.set("url", item.url);
          data.set("description", item.description ?? "");
          data.set("collectionId", targetCollection);
          const result = action === "trash" ? await deleteBookmarkAction(item.id) : await updateBookmarkAction(item.id, data);
          if (!result.ok) throw new Error(result.error);
          completed++;
          setSelected((current) => { const next = new Set(current); next.delete(item.id); return next; });
        }
        setChoosingCollection(false);
        toast.success(action === "trash" ? "Bookmarks moved to Trash" : "Bookmarks added to collection");
      } catch {
        toast.error("Some bookmarks could not be updated", { description: `${completed} of ${items.length} updated. Retry the remaining selection.` });
      } finally {
        router.refresh();
      }
    });
  };
  const [search, setSearch] = useState("");
  const [view, setView] = useState<3 | 4 | "list">(3);
  const [adding, setAdding] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggleSelected = (id: string) => !actionPending && setSelected((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const query = search.trim().toLowerCase();
  const filtered = bookmarks.filter((bookmark) => `${bookmark.title} ${bookmark.url} ${bookmark.description ?? ""}`.toLowerCase().includes(query));

  return <>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ctp-surface1/40 pb-4">
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 sm:w-auto text-lg font-medium text-ctp-text"><Bookmark className="size-5 text-ctp-mauve" aria-hidden="true" />Bookmarks</h1>
      <label className="flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-48 sm:max-w-64">
        <Search className="size-4 shrink-0 text-ctp-subtext0" aria-hidden="true" />
        <input type="search" aria-label="Search bookmarks" placeholder="Search bookmarks…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" />
      </label>
      {selected.size > 0 ? <Popover.Root>
        <Popover.Trigger asChild><button type="button" disabled={actionPending} className="min-h-11 shrink-0 rounded-md border border-ctp-mauve/40 bg-ctp-mauve/10 px-4 text-sm text-ctp-mauve disabled:opacity-50">{actionPending ? "Updating…" : `Selected (${selected.size}) ▾`}</button></Popover.Trigger>
        <Popover.Content align="end" sideOffset={6} className="z-50 min-w-48 rounded-md border border-ctp-surface1 bg-ctp-base p-1 shadow-lg">
          <Popover.Close asChild><button type="button" onClick={() => setChoosingCollection(true)} className="block w-full rounded px-3 py-2 text-left text-sm text-ctp-text hover:bg-ctp-surface0">Add to collection</button></Popover.Close>
          <Popover.Close asChild><button type="button" onClick={() => runAction("trash")} className="block w-full rounded px-3 py-2 text-left text-sm text-ctp-red hover:bg-ctp-surface0">Move to Trash</button></Popover.Close>
          <Popover.Close asChild><button type="button" onClick={() => { setSelected(new Set()); setSelecting(false); }} className="block w-full rounded border-t border-ctp-surface1 px-3 py-2 text-left text-sm text-ctp-subtext0 hover:bg-ctp-surface0">Cancel selection</button></Popover.Close>
        </Popover.Content>
      </Popover.Root> : (
      <button type="button" disabled={actionPending} aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()); }} className="min-h-11 shrink-0 rounded-md border border-ctp-surface1 px-4 text-sm text-ctp-subtext1 hover:bg-ctp-surface0">{selecting ? "Done" : "Select"}</button>
      )}
      <div role="group" aria-label="Bookmark view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1">
        {([3, 4] as const).map((columns) => (
          <button key={columns} type="button" title={`${columns}-column grid`} aria-label={`${columns}-column grid`} aria-pressed={view === columns} onClick={() => setView(columns)} className={`rounded p-2 ${view === columns ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {Array.from({ length: columns }, (_, column) => [0, 1].map((row) => <rect key={`${column}-${row}`} x={2 + column * (20 / columns)} y={3 + row * 10} width={20 / columns - 2} height={8} rx={0.75} />))}
            </svg>
          </button>
        ))}
        <button type="button" title="List view" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button>
      </div>
      <button type="button" onClick={() => setAdding(true)} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-ctp-mauve px-4 text-sm text-ctp-base hover:bg-ctp-lavender"><Plus className="size-4" aria-hidden="true" />Add Bookmark</button>
    </div>
    {choosingCollection && <EditorDialog title="Add selected bookmarks to collection" onClose={() => { if (!actionPending) setChoosingCollection(false); }}>
      <label className="block space-y-2 text-sm text-ctp-subtext1"><span>Collection</span><select value={targetCollection} disabled={actionPending} onChange={(event) => setTargetCollection(event.target.value)} className="min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3"><option value="" disabled>Choose a collection</option>{collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}</select></label>
      {!collections.length && <p className="mt-2 text-sm text-ctp-subtext0">Create a collection first.</p>}
      <button type="button" disabled={actionPending || !targetCollection} onClick={() => runAction("collection")} className="mt-4 min-h-11 rounded-md bg-ctp-mauve px-4 text-sm text-ctp-base disabled:opacity-50">{actionPending ? "Adding…" : `Add ${selected.size} selected`}</button>
    </EditorDialog>}
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === 3 ? "sm:grid-cols-2 xl:grid-cols-3" : view === 4 ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
      {filtered.map((bookmark) => <BookmarkCard key={bookmark.id} bookmark={bookmark} collections={collections} compact={view === "list"} selecting={selecting} selected={selected.has(bookmark.id)} onSelect={() => toggleSelected(bookmark.id)} />)}
    </ul> : <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{bookmarks.length ? "No bookmarks match your search." : "No bookmarks yet. Add your first bookmark to get started."}</p>}
    {adding && <EditorDialog title="Add Bookmark" onClose={() => setAdding(false)}><BookmarkForm collections={collections} onSaved={() => setAdding(false)} /></EditorDialog>}
  </>;
}
