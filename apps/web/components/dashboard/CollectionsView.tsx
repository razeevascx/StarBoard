"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { toast } from "@/components/hangry-ui/components/toast";
import { deleteCollectionsAction, updateCollectionsAction } from "@/app/dashboard/collections/actions";
import { Check, ChevronDown, Folder, Grid, List, Pencil, Search, Trash2, X } from "./pika-icons";
import type { Collection } from "@/lib/library";
import { FolderCard } from "./FolderCard";
import { COLLECTION_COLORS, collectionColor } from "@/lib/collection-colors";
import { CreateButton } from "./CreateButton";
import { EditorDialog } from "./EditorDialog";
import { Button } from "@/components/hangry-ui/components/button";

export function CollectionsView({ collections }: { collections: Collection[] }) {
  const router = useRouter();
  const [actionPending, startAction] = useTransition();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState<{ ids: string[]; label: string; bulk: boolean } | null>(null);
  const [editColor, setEditColor] = useState(COLLECTION_COLORS[0].value as string);
  const toggleSelected = (id: string) => setSelected((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const query = search.trim().toLowerCase();
  const filtered = collections.filter((collection) => (query || !collection.parentId) && `${collection.name} ${collection.description ?? ""}`.toLowerCase().includes(query));
  const deleteSelected = () => {
    const ids = collections.filter((collection) => selected.has(collection.id)).flatMap((collection) => collection.memberIds);
    setDeleting({ ids: [...new Set(ids)], label: `${selected.size} selected ${selected.size === 1 ? "collection" : "collections"}`, bulk: true });
  };
  const deleteOne = (collection: Collection) => setDeleting({ ids: collection.memberIds, label: collection.name, bulk: false });
  const confirmDelete = () => {
    if (!deleting) return;
    startAction(async () => {
      const result = await deleteCollectionsAction(deleting.ids);
      if (!result.ok) { toast.error(result.error ?? "Could not move the collection to Trash."); return; }
      if (deleting.bulk) { setSelected(new Set()); setSelecting(false); }
      setDeleting(null);
      toast.success(deleting.bulk ? "Collections moved to Trash" : "Collection moved to Trash");
      router.refresh();
    });
  };
  const saveEdit = (event: React.FormEvent<HTMLFormElement>) => {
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
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 text-lg font-medium text-ctp-text sm:w-auto"><Folder className="size-5 text-ctp-mauve" aria-hidden="true" />Collections</h1>
      <label className="mx-auto flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-[min(24rem,100%)] sm:max-w-md lg:basis-0">
        <Search className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-subtext0" aria-hidden="true" />
        <input type="search" aria-label="Search collections" placeholder="Search collections…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" />
      </label>
      {selected.size > 0 ? <Popover.Root>
        <Popover.Trigger asChild><button type="button" disabled={actionPending} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-mauve/40 bg-ctp-mauve/10 px-4 text-sm text-ctp-mauve disabled:opacity-50">{actionPending ? "Deleting…" : <>Selected ({selected.size})<ChevronDown className="size-5 rounded-md bg-ctp-mauve/15" aria-hidden="true" /></>}</button></Popover.Trigger>
        <Popover.Content align="end" sideOffset={6} className="z-50 min-w-48 rounded-md border border-ctp-surface1 bg-ctp-base p-1 shadow-lg">
          <Popover.Close asChild><button type="button" onClick={deleteSelected} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-red hover:bg-ctp-surface0"><Trash2 className="size-5 rounded-md bg-ctp-red/10 p-1" aria-hidden="true" />Move collections to Trash</button></Popover.Close>
          <div aria-hidden="true" className="my-1 border-t border-ctp-surface1" />
          <Popover.Close asChild><button type="button" onClick={() => { setSelected(new Set()); setSelecting(false); }} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ctp-subtext0 hover:bg-ctp-surface0"><X className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />Cancel selection</button></Popover.Close>
        </Popover.Content>
      </Popover.Root> : <button type="button" disabled={actionPending} aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()); }} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 px-4 text-sm text-ctp-subtext1 hover:bg-ctp-surface0"><Check className="size-4 rounded-md bg-ctp-surface0" aria-hidden="true" />{selecting ? "Done" : "Select"}</button>}
      <div role="group" aria-label="Collection view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1">
        <button type="button" title="Grid view" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`rounded p-2 ${view === "grid" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><Grid className="size-4" aria-hidden="true" /></button>
        <button type="button" title="List view" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button>
      </div>
      <CreateButton collections={collections} />
    </div>
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}>
      {filtered.map((collection) => <li key={collection.id}><FolderCard selection={selecting && <input type="checkbox" checked={selected.has(collection.id)} onChange={() => toggleSelected(collection.id)} aria-label={`Select ${collection.name}`} className="size-4 accent-ctp-mauve" />} actions={!selecting && <>
        <button type="button" aria-label={`Edit ${collection.name}`} title="Edit collection" disabled={actionPending} onClick={() => { setEditing(collection); setEditColor(collectionColor(collection.id, collection.color)); }} className="rounded p-2 text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text disabled:opacity-50"><Pencil className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" /></button>
        <button type="button" aria-label={`Move ${collection.name} to Trash`} title="Move to Trash" disabled={actionPending} onClick={() => deleteOne(collection)} className="rounded p-2 text-ctp-subtext0 hover:bg-ctp-red/10 hover:text-ctp-red disabled:opacity-50"><Trash2 className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" /></button>
      </>} onSelect={selecting ? () => toggleSelected(collection.id) : undefined} href={`/dashboard/collections/${collection.id}`} name={collection.name} description={collection.description} bookmarkCount={collection.bookmarkCount} color={collectionColor(collection.id, collection.color)} /></li>)}
    </ul> : <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{collections.length ? "No collections match your search." : "No collections yet. Add your first collection to get started."}</p>}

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
