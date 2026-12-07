"use client";

import { Suspense, useState, useTransition } from "react";
import { Popover } from "radix-ui";
import { useRouter } from "next/navigation";
import { deleteBookmarkAction, updateBookmarkAction } from "@/app/dashboard/bookmarks/actions";
import { toast } from "@/components/hangry-ui/components/toast";
import { Bookmark, Check, ChevronDown, Grid, List, Plus, Search, Trash2, X } from "./pika-icons";
import type { Collection, SavedBookmark } from "@/lib/library";
import type { Previewed } from "@/lib/preview";
import { BookmarkCard, BookmarkCardFallback } from "./BookmarkCard";
import { BookmarkForm } from "./BookmarkForm";
import { EditorDialog } from "./EditorDialog";

export function BookmarksView({ bookmarks, collections }: { bookmarks: Previewed<SavedBookmark>[]; collections: Collection[] }) {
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
  const [view, setView] = useState<"grid" | "list">("grid");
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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ctp-surface1/40 pb-4 lg:flex-nowrap">
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 text-lg font-medium text-ctp-text sm:w-auto"><Bookmark className="size-5 text-ctp-mauve" aria-hidden="true" />Bookmarks</h1>
      <label className="mx-auto flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-[min(24rem,100%)] sm:max-w-md lg:basis-0">
        <Search className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-subtext0" aria-hidden="true" />
        <input type="search" aria-label="Search bookmarks" placeholder="Search bookmarks…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" />
      </label>
      {selected.size > 0 ? <Popover.Root>
        <Popover.Trigger asChild><button type="button" disabled={actionPending} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-mauve/40 bg-ctp-mauve/10 px-4 text-sm text-ctp-mauve disabled:opacity-50">{actionPending ? "Updating…" : <>Selected ({selected.size})<ChevronDown className="size-5 rounded-md bg-ctp-mauve/15" aria-hidden="true" /></>}</button></Popover.Trigger>
        <Popover.Content align="end" sideOffset={6} className="z-50 min-w-48 rounded-md border border-ctp-surface1 bg-ctp-base p-1 shadow-lg">
          <Popover.Close asChild><button type="button" onClick={() => setChoosingCollection(true)} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-text hover:bg-ctp-surface0"><Plus className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />Add to collection</button></Popover.Close>
          <Popover.Close asChild><button type="button" onClick={() => runAction("trash")} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-red hover:bg-ctp-surface0"><Trash2 className="size-5 rounded-md bg-ctp-red/10 p-1" aria-hidden="true" />Move to Trash</button></Popover.Close>
          <div aria-hidden="true" className="my-1 border-t border-ctp-surface1" />
          <Popover.Close asChild><button type="button" onClick={() => { setSelected(new Set()); setSelecting(false); }} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-subtext0 hover:bg-ctp-surface0"><X className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />Cancel selection</button></Popover.Close>
        </Popover.Content>
      </Popover.Root> : (
      <button type="button" disabled={actionPending} aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()); }} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 px-4 text-sm text-ctp-subtext1 hover:bg-ctp-surface0"><Check className="size-4 rounded-md bg-ctp-surface0" aria-hidden="true" />{selecting ? "Done" : "Select"}</button>
      )}
      <div role="group" aria-label="Bookmark view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1">
        <button type="button" title="Grid view" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`rounded p-2 ${view === "grid" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><Grid className="size-4" aria-hidden="true" /></button>
        <button type="button" title="List view" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button>
      </div>
      <button type="button" onClick={() => setAdding(true)} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-ctp-mauve px-4 text-sm text-ctp-base hover:bg-ctp-lavender [&>svg]:rounded-md [&>svg]:bg-current/10 [&>svg]:p-0.5"><Plus className="size-4" aria-hidden="true" />Add Bookmark</button>
    </div>
    {choosingCollection && <EditorDialog title="Add selected bookmarks to collection" onClose={() => { if (!actionPending) setChoosingCollection(false); }}>
      <label className="block space-y-2 text-sm text-ctp-subtext1"><span>Collection</span><select value={targetCollection} disabled={actionPending} onChange={(event) => setTargetCollection(event.target.value)} className="min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3"><option value="" disabled>Choose a collection</option>{collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}</select></label>
      {!collections.length && <p className="mt-2 text-sm text-ctp-subtext0">Create a collection first.</p>}
      <button type="button" disabled={actionPending || !targetCollection} onClick={() => runAction("collection")} className="mt-4 min-h-11 rounded-md bg-ctp-mauve px-4 text-sm text-ctp-base disabled:opacity-50">{actionPending ? "Adding…" : `Add ${selected.size} selected`}</button>
    </EditorDialog>}
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}>
      {filtered.map((bookmark) => (
        <Suspense key={bookmark.id} fallback={<BookmarkCardFallback compact={view === "list"} />}>
          <BookmarkCard bookmark={bookmark} collections={collections} compact={view === "list"} selecting={selecting} selected={selected.has(bookmark.id)} onSelect={() => toggleSelected(bookmark.id)} />
        </Suspense>
      ))}
    </ul> : <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{bookmarks.length ? "No bookmarks match your search." : "No bookmarks yet. Add your first bookmark to get started."}</p>}
    {adding && <EditorDialog title="Add Bookmark" onClose={() => setAdding(false)}><BookmarkForm collections={collections} onSaved={() => setAdding(false)} /></EditorDialog>}
  </>;
}
