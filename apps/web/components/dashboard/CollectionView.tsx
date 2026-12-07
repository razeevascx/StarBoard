"use client";

import { Suspense, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { deleteCollectionsAction, updateCollectionsAction } from "@/app/dashboard/collections/actions";
import { deleteBookmarkAction, updateBookmarkAction } from "@/app/dashboard/bookmarks/actions";
import { toast } from "@/components/hangry-ui/components/toast";
import { Folder, List, Search, Grid, Plus, Pencil, Trash2, Check, ChevronDown, X } from "./pika-icons";
import type { Collection, SavedBookmark } from "@/lib/library";
import type { Previewed } from "@/lib/preview";
import { BookmarkCard, BookmarkCardFallback } from "./BookmarkCard";
import { EditorDialog } from "./EditorDialog";
import { FolderCard } from "./FolderCard";
import { CreateButton } from "./CreateButton";
import { COLLECTION_COLORS, collectionColor } from "@/lib/collection-colors";
import { Button } from "@/components/hangry-ui/components/button";

export function CollectionView({ collection, bookmarks, collections, subfolders }: Readonly<{ collection: Collection; bookmarks: Previewed<SavedBookmark>[]; collections: Collection[]; subfolders: Collection[] }>) {
  const router = useRouter();
  const [actionPending, startAction] = useTransition();
  const [editing, setEditing] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState<{ ids: string[]; label: string; bulk: boolean } | null>(null);
  const [editColor, setEditColor] = useState(COLLECTION_COLORS[0].value as string);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<3 | 4 | "list">(3);
  const [selecting, setSelecting] = useState(false);
  const [selectedFolders, setSelectedFolders] = useState<Set<string>>(new Set());
  const [selectedBookmarks, setSelectedBookmarks] = useState<Set<string>>(new Set());
  const [choosingCollection, setChoosingCollection] = useState(false);
  const [targetCollection, setTargetCollection] = useState("");
  const toggleFolder = (id: string) => setSelectedFolders((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const toggleBookmark = (id: string) => setSelectedBookmarks((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const clearSelection = () => { setSelectedFolders(new Set()); setSelectedBookmarks(new Set()); setSelecting(false); };
  const selectedCount = selectedFolders.size + selectedBookmarks.size;
  const query = search.trim().toLowerCase();
  const filtered = bookmarks.filter((bookmark) => `${bookmark.title} ${bookmark.url} ${bookmark.description ?? ""}`.toLowerCase().includes(query));
  const deleteFolder = (folder: Collection) => setDeleting({ ids: folder.memberIds, label: folder.name, bulk: false });
  const deleteSelectedFolders = () => {
    const ids = subfolders.filter((folder) => selectedFolders.has(folder.id)).flatMap((folder) => folder.memberIds);
    setDeleting({ ids: [...new Set(ids)], label: `${selectedFolders.size} selected ${selectedFolders.size === 1 ? "folder" : "folders"}`, bulk: true });
  };
  const confirmDelete = () => {
    if (!deleting) return;
    startAction(async () => {
      const result = await deleteCollectionsAction(deleting.ids);
      if (!result.ok) { toast.error(result.error ?? "Could not move the selected folders to Trash."); return; }
      if (deleting.bulk) setSelectedFolders(new Set());
      setDeleting(null);
      toast.success(deleting.bulk ? "Folders moved to Trash" : "Collection moved to Trash");
      router.refresh();
    });
  };
  const runBookmarkAction = (action: "collection" | "trash") => {
    const items = bookmarks.filter((item) => selectedBookmarks.has(item.id));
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
          setSelectedBookmarks((current) => { const next = new Set(current); next.delete(item.id); return next; });
        }
        setChoosingCollection(false);
        toast.success(action === "trash" ? "Bookmarks moved to Trash" : "Bookmarks moved to collection");
      } catch {
        toast.error("Some bookmarks could not be updated", { description: `${completed} of ${items.length} updated. Retry the remaining selection.` });
      } finally { router.refresh(); }
    });
  };
  const saveEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    const formData = new FormData(event.currentTarget);
    formData.set("color", editColor);
    startAction(async () => {
      const result = await updateCollectionsAction(editing.memberIds, formData);
      if (!result.ok) { toast.error(result.error ?? "Could not update the collection."); return; }
      setEditing(null);
      toast.success("Collection updated");
      router.refresh();
    });
  };
  return <>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ctp-surface1/40 pb-4 lg:flex-nowrap">
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 text-lg font-medium text-ctp-text sm:w-auto"><Folder className="size-5 text-ctp-mauve" aria-hidden="true" />{collection.name}</h1>
      <label className="mx-auto flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-[min(24rem,100%)] sm:max-w-md lg:basis-0"><Search className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-subtext0" aria-hidden="true" /><input type="search" aria-label="Search bookmarks in this folder" placeholder="Search bookmarks…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" /></label>
      {selectedCount > 0 ? <Popover.Root>
        <Popover.Trigger asChild><button type="button" disabled={actionPending} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-mauve/40 bg-ctp-mauve/10 px-4 text-sm text-ctp-mauve disabled:opacity-50">{actionPending ? "Updating…" : <>Selected ({selectedCount})<ChevronDown className="size-5 rounded-md bg-ctp-mauve/15" aria-hidden="true" /></>}</button></Popover.Trigger>
        <Popover.Content align="end" sideOffset={6} className="z-50 min-w-48 rounded-md border border-ctp-surface1 bg-ctp-base p-1 shadow-lg">
          {selectedBookmarks.size > 0 && <Popover.Close asChild><button type="button" onClick={() => setChoosingCollection(true)} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-text hover:bg-ctp-surface0"><Plus className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />Move bookmarks to collection</button></Popover.Close>}
          {selectedBookmarks.size > 0 && <Popover.Close asChild><button type="button" onClick={() => runBookmarkAction("trash")} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-red hover:bg-ctp-surface0"><Trash2 className="size-5 rounded-md bg-ctp-red/10 p-1" aria-hidden="true" />Move bookmarks to Trash</button></Popover.Close>}
          {selectedFolders.size > 0 && <Popover.Close asChild><button type="button" onClick={deleteSelectedFolders} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-red hover:bg-ctp-surface0"><Trash2 className="size-5 rounded-md bg-ctp-red/10 p-1" aria-hidden="true" />Move folders to Trash</button></Popover.Close>}
          <div aria-hidden="true" className="my-1 border-t border-ctp-surface1" />
          <Popover.Close asChild><button type="button" onClick={clearSelection} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-subtext0 hover:bg-ctp-surface0"><X className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />Cancel selection</button></Popover.Close>
        </Popover.Content>
      </Popover.Root> : <button type="button" disabled={actionPending} aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelectedFolders(new Set()); setSelectedBookmarks(new Set()); }} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 px-4 text-sm text-ctp-subtext1 hover:bg-ctp-surface0"><Check className="size-4 rounded-md bg-ctp-surface0" aria-hidden="true" />{selecting ? "Done" : "Select"}</button>}
      <div role="group" aria-label="Collection view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1"><button type="button" aria-label="Grid view" aria-pressed={view !== "list"} onClick={() => setView(3)} className={`rounded p-2 ${view !== "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><Grid className="size-4" aria-hidden="true" /></button><button type="button" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button></div>
      <CreateButton collections={collections} initialKind="bookmark" defaultCollectionId={collection.id} />
    </div>
    {subfolders.length > 0 && <section aria-label="Subfolders" className="mt-2"><ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{subfolders.map((folder) => <li key={folder.id}><FolderCard href={`/dashboard/collections/${folder.id}`} name={folder.name} description={folder.description} bookmarkCount={folder.bookmarkCount} color={collectionColor(folder.id, folder.color)} selection={selecting && <input type="checkbox" checked={selectedFolders.has(folder.id)} onChange={() => toggleFolder(folder.id)} aria-label={`Select ${folder.name}`} className="size-4 accent-ctp-mauve" />} onSelect={selecting ? () => toggleFolder(folder.id) : undefined} actions={!selecting && <>
      <button type="button" aria-label={`Edit ${folder.name}`} title="Edit collection" disabled={actionPending} onClick={() => { setEditing(folder); setEditColor(collectionColor(folder.id, folder.color)); }} className="rounded p-2 text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text disabled:opacity-50"><Pencil className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" /></button>
      <button type="button" aria-label={`Move ${folder.name} to Trash`} title="Move to Trash" disabled={actionPending} onClick={() => deleteFolder(folder)} className="rounded p-2 text-ctp-subtext0 hover:bg-ctp-red/10 hover:text-ctp-red disabled:opacity-50"><Trash2 className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" /></button>
    </>} /></li>)}</ul></section>}
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === "list" ? "grid-cols-1 sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"}`}>{filtered.map((bookmark) => (
      <Suspense key={bookmark.id} fallback={<BookmarkCardFallback compact={view === "list"} />}>
        <BookmarkCard bookmark={bookmark} collections={collections} compact={view === "list"} selecting={selecting} selected={selectedBookmarks.has(bookmark.id)} onSelect={() => toggleBookmark(bookmark.id)} />
      </Suspense>
    ))}</ul> : <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{bookmarks.length ? "No bookmarks match your search." : subfolders.length ? "No bookmarks saved directly in this folder." : "No bookmarks in this collection yet."}</p>}
    {choosingCollection && <EditorDialog title="Move selected bookmarks to collection" onClose={() => { if (!actionPending) setChoosingCollection(false); }}><label className="block space-y-2 text-sm text-ctp-subtext1"><span>Collection</span><select value={targetCollection} disabled={actionPending} onChange={(event) => setTargetCollection(event.target.value)} className="min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3"><option value="" disabled>Choose a collection</option>{collections.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button type="button" disabled={actionPending || !targetCollection} onClick={() => runBookmarkAction("collection")} className="mt-4 min-h-11 rounded-md bg-ctp-mauve px-4 text-sm text-ctp-base disabled:opacity-50">{actionPending ? "Moving…" : `Move ${selectedBookmarks.size} selected`}</button></EditorDialog>}
    {editing && <EditorDialog title="Edit collection" onClose={() => { if (!actionPending) setEditing(null); }}>
      <form onSubmit={saveEdit} className="space-y-4">
        <label className="block space-y-1.5 text-sm font-medium text-ctp-subtext1"><span>Name</span><input name="name" defaultValue={editing.name} required maxLength={120} className="min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3 text-ctp-text" /></label>
        <label className="block space-y-1.5 text-sm font-medium text-ctp-subtext1"><span>Description</span><input name="description" defaultValue={editing.description ?? ""} maxLength={500} className="min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3 text-ctp-text" /></label>
        <fieldset><legend className="mb-2 text-sm font-medium text-ctp-subtext1">Folder color</legend><div className="flex gap-2">{COLLECTION_COLORS.map((option) => <button key={option.value} type="button" title={option.name} aria-label={option.name} aria-pressed={editColor === option.value} onClick={() => setEditColor(option.value)} className={`size-9 rounded-full border-2 ${editColor === option.value ? "border-ctp-text" : "border-transparent"}`} style={{ backgroundColor: option.value }} />)}<input type="color" aria-label="Custom folder color" value={editColor} onChange={(event) => setEditColor(event.target.value)} className="size-9 cursor-pointer" /></div></fieldset>
        <button type="submit" disabled={actionPending} className="min-h-11 rounded-md bg-ctp-mauve px-5 text-sm font-semibold text-ctp-base disabled:opacity-60">{actionPending ? "Saving…" : "Save changes"}</button>
      </form>
    </EditorDialog>}
    {deleting && <EditorDialog title={`Move ${deleting.label} to Trash?`} onClose={() => setDeleting(null)}>
      <p className="text-sm text-ctp-subtext1">You can restore {deleting.label} from Trash. Its bookmarks stay with the collection.</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" autoFocus disabled={actionPending} onClick={() => setDeleting(null)}>Cancel</Button>
        <Button variant="destructive" disabled={actionPending} onClick={confirmDelete}>{actionPending ? "Moving…" : "Move to Trash"}</Button>
      </div>
    </EditorDialog>}
  </>;
}
