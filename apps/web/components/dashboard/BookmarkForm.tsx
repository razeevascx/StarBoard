"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { createCollectionAction } from "@/app/dashboard/collections/actions";
import { useRouter } from "next/navigation";
import { createBookmarkAction, updateBookmarkAction } from "@/app/dashboard/bookmarks/actions";
import { toast } from "@/components/hangry-ui/components/toast";
import type { Collection, SavedBookmark } from "@/lib/library";
import { COLLECTION_COLORS } from "@/lib/collection-colors";
import { EditorDialog } from "./EditorDialog";
import { Popover } from "radix-ui";
import { Check, ChevronDown, Palette, Plus, Search } from "lucide-react";

const inputClass = "min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3 text-sm text-ctp-text outline-none placeholder:text-ctp-overlay0 focus:border-ctp-mauve";

export function BookmarkForm({ collections, bookmark, defaultCollectionId, onSaved }: {
  collections: Collection[];
  bookmark?: SavedBookmark;
  defaultCollectionId?: string;
  onSaved: () => void;
}) {
  const router = useRouter();
  const collectionHintId = useId();
  const [pending, startTransition] = useTransition();
  const [selectedCollectionId, setSelectedCollectionId] = useState(bookmark?.collectionId ?? defaultCollectionId ?? "");
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [collectionSearch, setCollectionSearch] = useState("");
  const [creatingCollection, setCreatingCollection] = useState(false);
  const [color, setColor] = useState<string>(COLLECTION_COLORS[0].value);
  const [collectionName, setCollectionName] = useState("");
  const [collectionPending, startCollectionTransition] = useTransition();
  const [collectionError, setCollectionError] = useState("");
  const [error, setError] = useState("");

  const addCollection = () => {
    const name = collectionName.trim();
    if (!name) {
      setCollectionError("Enter a collection name.");
      return;
    }
    setCollectionError("");
    startCollectionTransition(async () => {
      try {
        const data = new FormData();
        data.set("name", name);
        data.set("color", color);
        await createCollectionAction(data);
        router.refresh();
        setCreatingCollection(false);
        setCollectionName("");
        setColor(COLLECTION_COLORS[0].value);
        toast.success("Collection created", { description: name });
      } catch {
        setCollectionError("Unable to create collection. Try another name.");
      }
    });
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      try {
        const result = bookmark
          ? await updateBookmarkAction(bookmark.id, formData)
          : await createBookmarkAction(formData);
        if (!result.ok) {
          const msg = result.error ?? "Unable to save bookmark.";
          setError(msg);
          toast.error("Could not save bookmark", { description: msg });
          return;
        }
        const title = String(formData.get("title") ?? "").trim();
        toast.success(bookmark ? "Bookmark updated" : "Bookmark added", {
          description: title || undefined,
        });
        router.refresh();
        onSaved();
      } catch {
        setError("Unable to save bookmark. Please try again.");
        toast.error("Could not save bookmark", { description: "Please try again." });
      }
    });
  };

  return (
    <>
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-1.5 text-sm font-medium text-ctp-subtext1">
        <span>URL</span>
        <input className={inputClass} name="url" type="url" required maxLength={4096} placeholder="https://example.com" defaultValue={bookmark?.url} />
      </label>
      <label className="block space-y-1.5 text-sm font-medium text-ctp-subtext1">
        <span>Title</span>
        <input className={inputClass} name="title" required maxLength={500} placeholder="A name you will recognize" defaultValue={bookmark?.title} />
      </label>
      <label className="block space-y-1.5 text-sm font-medium text-ctp-subtext1">
        <span>Description <span className="font-normal text-ctp-overlay0">(optional)</span></span>
        <textarea className={`${inputClass} h-16 resize-none py-2`} rows={2} name="description" maxLength={2000} placeholder="Why did you save this?" defaultValue={bookmark?.description ?? ""} />
      </label>
      <div className="space-y-1.5 text-sm text-ctp-subtext1">
        <span>Collection</span>
        <input type="hidden" name="collectionId" value={selectedCollectionId} />
        <Popover.Root open={collectionOpen} onOpenChange={(open) => { setCollectionOpen(open); if (!open) setCollectionSearch(""); }}>
          <Popover.Trigger asChild>
            <button type="button" aria-label="Choose collection" className={`${inputClass} flex items-center justify-between gap-2 text-left`}>
              <span className="truncate">{collections.find((collection) => collection.id === selectedCollectionId)?.name ?? "No collection"}</span>
              <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
            </button>
          </Popover.Trigger>
          <Popover.Content side="top" align="start" sideOffset={4} aria-label="Choose collection" className="z-50 flex w-[var(--radix-popover-trigger-width)] flex-col overflow-hidden rounded-md border border-ctp-surface1 bg-ctp-base shadow-lg">
            <div className="flex shrink-0 items-center gap-2 border-b border-ctp-surface1 px-3">
              <Search className="size-4" aria-hidden="true" />
              <input aria-label="Search collections" placeholder="Search collections…" value={collectionSearch} onChange={(event) => setCollectionSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} className="min-h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" />
            </div>
            <div className="max-h-40 overflow-y-auto overscroll-contain p-1" role="group" aria-label="Collections">
              {[{ id: "", name: "No collection" }, ...collections].filter((collection) => collection.name.toLowerCase().includes(collectionSearch.trim().toLowerCase())).map((collection) => (
                <button key={collection.id} type="button" aria-pressed={selectedCollectionId === collection.id} onClick={() => { setSelectedCollectionId(collection.id); setCollectionOpen(false); setCollectionSearch(""); }} className="flex min-h-9 w-full items-center justify-between gap-2 rounded px-2 py-2 text-left text-sm hover:bg-ctp-surface0 focus-visible:bg-ctp-surface0">
                  <span className="truncate">{collection.name}</span>
                  {selectedCollectionId === collection.id && <Check className="size-4 shrink-0 text-ctp-mauve" aria-hidden="true" />}
                </button>
              ))}
              {![{ name: "No collection" }, ...collections].some((collection) => collection.name.toLowerCase().includes(collectionSearch.trim().toLowerCase())) && <p className="px-2 py-3 text-sm text-ctp-subtext0">No collections found</p>}
            </div>
            <div className="shrink-0 border-t border-ctp-surface1 p-2">
            <button type="button" onClick={() => { setCollectionName(collectionSearch); setCollectionOpen(false); setCollectionSearch(""); setCreatingCollection(true); }} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-ctp-mauve px-4 py-2 text-sm text-ctp-base transition-colors hover:bg-ctp-lavender">
              <Plus className="size-4" aria-hidden="true" /> Add new collection
            </button>
            </div>
          </Popover.Content>
        </Popover.Root>
      </div>
      {error && <p role="alert" className="text-sm text-ctp-red">{error}</p>}
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={pending || collectionPending} className="min-h-11 rounded-md bg-ctp-mauve px-5 text-sm font-semibold text-ctp-base hover:bg-ctp-lavender disabled:opacity-60">
          {pending ? "Saving…" : bookmark ? "Save changes" : "Add bookmark"}
        </button>
      </div>
    </form>
      {creatingCollection && (
        <EditorDialog title="Add collection" onClose={() => { setCreatingCollection(false); setCollectionError(""); }}>
        <div className="space-y-4">
          <label className="block space-y-1.5 text-sm text-ctp-subtext1">
            <span>Collection name</span>
            <input className={inputClass} aria-describedby={collectionHintId} value={collectionName} maxLength={120} disabled={collectionPending} onChange={(event) => setCollectionName(event.target.value)} onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (!collectionPending) addCollection();
              }
            }} />
          </label>
          <p id={collectionHintId} className="text-xs text-ctp-subtext0">Choose a short name for this Collection.</p>
              <fieldset disabled={collectionPending}>
                <legend className="mb-2 text-sm font-medium text-ctp-subtext1">Folder color</legend>
                <div className="flex flex-wrap gap-2">
                  {COLLECTION_COLORS.map((option) => (
                    <button key={option.value} type="button" aria-label={option.name} aria-pressed={color === option.value} title={option.name} onClick={() => setColor(option.value)} className={`size-9 rounded-full border-2 transition-transform hover:scale-110 ${color === option.value ? "border-ctp-text" : "border-transparent"}`} style={{ backgroundColor: option.value }} />
                  ))}
                  <label className={`relative flex size-9 cursor-pointer items-center justify-center rounded-full border-2 text-ctp-text transition-transform hover:scale-110 ${COLLECTION_COLORS.some((option) => option.value === color) ? "border-ctp-surface1" : "border-ctp-text"}`} style={{ backgroundColor: `${color}88` }} title="Custom color">
                    <Palette className="size-4" aria-hidden="true" />
                    <input type="color" aria-label="Custom folder color" value={color} onChange={(event) => setColor(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                  </label>
                </div>
              </fieldset>
          {collectionError && <p role="alert" className="text-sm text-ctp-red">{collectionError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={collectionPending} onClick={() => { setCreatingCollection(false); setCollectionError(""); }} className="rounded-md px-3 py-2 text-sm text-ctp-subtext1 disabled:opacity-60">Cancel</button>
            <button type="button" disabled={collectionPending} onClick={addCollection} className="rounded-md bg-ctp-mauve px-3 py-2 text-sm text-ctp-base hover:bg-ctp-lavender disabled:opacity-60">{collectionPending ? "Creating…" : "Create collection"}</button>
          </div>
        </div>
        </EditorDialog>
      )}
    </>
  );
}
