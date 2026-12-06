"use client";

import { useState, useTransition, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Palette, Plus } from "lucide-react";
import { createCollectionAction } from "@/app/dashboard/collections/actions";
import { Tabs, TabsList, TabsTrigger } from "@/components/hangry-ui/components/tabs";
import { toast } from "@/components/hangry-ui/components/toast";
import { COLLECTION_COLORS } from "@/lib/collection-colors";
import type { Collection } from "@/lib/library";
import { BookmarkForm } from "./BookmarkForm";
import { EditorDialog } from "./EditorDialog";

export function CreateButton({ collections, collectionOnly = false }: { collections: Collection[]; collectionOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"bookmark" | "collection">(collectionOnly ? "collection" : "bookmark");
  const [color, setColor] = useState<string>(COLLECTION_COLORS[0].value);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const selectedCollectionId = pathname.match(/^\/dashboard\/collections\/([0-9a-f-]+)$/i)?.[1];

  const submitCollection = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      try {
        await createCollectionAction(formData);
        const name = String(formData.get("name") ?? "").trim();
        toast.success("Collection created", { description: name || undefined });
        router.refresh();
        setOpen(false);
      } catch {
        setError("Unable to create collection. Try another name.");
        toast.error("Unable to create collection", { description: "Try another name." });
      }
    });
  };

  return (
    <>
      <button type="button" aria-label={collectionOnly ? "Add Collection" : "Add bookmark or collection"} title={collectionOnly ? "Add Collection" : "Add bookmark or collection"} onClick={() => setOpen(true)} className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-ctp-mauve text-sm text-ctp-base transition-colors hover:bg-ctp-lavender ${collectionOnly ? "px-4" : "w-11"}`}>
        <Plus className="size-4" aria-hidden="true" />
        {collectionOnly && "Add Collection"}
      </button>
      {open && (
        <EditorDialog title={kind === "bookmark" ? "Add bookmark" : "Add collection"} onClose={() => setOpen(false)}>
          {!collectionOnly && <Tabs
            value={kind}
            onValueChange={(value) => {
              setKind(value === "collection" ? "collection" : "bookmark");
              setError("");
            }}
            className="mb-6"
          >
            <TabsList aria-label="Item type" className="w-full">
              <TabsTrigger value="bookmark">Bookmark</TabsTrigger>
              <TabsTrigger value="collection">Collection</TabsTrigger>
            </TabsList>
          </Tabs>}
          {kind === "bookmark" ? (
            <BookmarkForm collections={collections} defaultCollectionId={selectedCollectionId} onSaved={() => setOpen(false)} />
          ) : (
            <form onSubmit={submitCollection} className="space-y-4">
              <label className="block space-y-1.5 text-sm font-medium text-ctp-subtext1">
                <span>Name</span>
                <input name="name" required maxLength={120} placeholder="e.g. Inspo" className="min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3 text-ctp-text outline-none focus:border-ctp-mauve" />
              </label>
              <label className="block space-y-1.5 text-sm font-medium text-ctp-subtext1">
                <span>Description <span className="font-normal text-ctp-overlay0">(optional)</span></span>
                <input name="description" maxLength={500} className="min-h-11 w-full rounded-md border border-ctp-surface1 bg-ctp-base px-3 text-ctp-text outline-none focus:border-ctp-mauve" />
              </label>
              <fieldset>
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
                <input type="hidden" name="color" value={color} />
              </fieldset>
              {error && <p role="alert" className="text-sm text-ctp-red">{error}</p>}
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={pending} className="min-h-11 rounded-md bg-ctp-mauve px-5 text-sm font-semibold text-ctp-base hover:bg-ctp-lavender disabled:opacity-60">{pending ? "Creating…" : "Create collection"}</button>
              </div>
            </form>
          )}
        </EditorDialog>
      )}
    </>
  );
}
