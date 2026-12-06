"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { permanentlyDeleteCollectionsAction, restoreCollectionsAction } from "@/app/dashboard/collections/actions";
import { Button } from "@/components/hangry-ui/components/button";
import { toast } from "@/components/hangry-ui/components/toast";
import type { Collection } from "@/lib/library";
import { EditorDialog } from "./EditorDialog";
import { RefreshCcw as RotateCcw, Trash2 } from "./pika-icons";

export function TrashCollectionActions({ collection }: { collection: Collection }) {
  const router = useRouter();
  const [pending, startAction] = useTransition();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const restore = () => startAction(async () => {
    const result = await restoreCollectionsAction(collection.memberIds);
    if (!result.ok) { toast.error(result.error ?? "Could not restore collection."); return; }
    toast.success("Collection restored", { description: collection.name });
    router.refresh();
  });

  const permanentlyDelete = () => startAction(async () => {
    const result = await permanentlyDeleteCollectionsAction(collection.memberIds);
    if (!result.ok) { toast.error(result.error ?? "Could not permanently delete collection."); return; }
    setConfirmingDelete(false);
    toast.success("Collection deleted permanently", { description: collection.name });
    router.refresh();
  });

  return <>
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <Button variant="outline" disabled={pending} onClick={restore} className="min-h-9 min-w-0 flex-1 border-ctp-mauve/40 bg-ctp-mauve/10 px-3 py-1.5 text-xs text-ctp-mauve hover:bg-ctp-mauve/20"><RotateCcw className="size-3.5" aria-hidden="true" />Restore</Button>
      <Button variant="outline" aria-label={`Delete ${collection.name} permanently`} disabled={pending} onClick={() => setConfirmingDelete(true)} className="min-h-9 min-w-0 flex-1 border-ctp-red/40 bg-ctp-red/10 px-3 py-1.5 text-xs text-ctp-red hover:bg-ctp-red/20"><Trash2 className="size-3.5" aria-hidden="true" />Delete</Button>
    </div>
    {confirmingDelete && <EditorDialog title="Delete collection permanently?" onClose={() => setConfirmingDelete(false)}>
      <p className="text-sm text-ctp-subtext1">This permanently deletes {collection.name}. Its bookmarks will remain in your library without a collection.</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" autoFocus disabled={pending} onClick={() => setConfirmingDelete(false)}>Cancel</Button>
        <Button variant="destructive" disabled={pending} onClick={permanentlyDelete}>{pending ? "Deleting…" : "Delete permanently"}</Button>
      </div>
    </EditorDialog>}
  </>;
}
