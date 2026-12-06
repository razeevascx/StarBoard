"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCcw as RotateCcw, Trash2 } from "./pika-icons";
import {
  permanentlyDeleteBookmarkAction,
  permanentlyDeleteAllTrashedBookmarksAction,
  restoreAllTrashedBookmarksAction,
  restoreBookmarkAction,
} from "@/app/dashboard/bookmarks/actions";
import { permanentlyDeleteAllCollectionsAction, restoreAllCollectionsAction } from "@/app/dashboard/collections/actions";
import { EditorDialog } from "@/components/dashboard/EditorDialog";
import { Button } from "@/components/hangry-ui/components/button";
import { toast } from "@/components/hangry-ui/components/toast";

type TrashedBookmark = {
  id: string;
  title: string;
  url: string;
};

export function TrashActions({ bookmark, hasBookmarks = false, hasCollections = false }: { bookmark?: TrashedBookmark; hasBookmarks?: boolean; hasCollections?: boolean }) {
  const router = useRouter();
  const [restoring, startRestore] = useTransition();
  const [deleting, startDelete] = useTransition();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const restore = () => {
    startRestore(async () => {
      try {
        if (bookmark) {
          const result = await restoreBookmarkAction(bookmark.id);
          if (!result.ok) throw new Error(result.error);
        } else {
          if (hasCollections) {
            const result = await restoreAllCollectionsAction();
            if (!result.ok) throw new Error(result.error);
          }
          if (hasBookmarks) {
            await restoreAllTrashedBookmarksAction();
          }
        }
        toast.success(bookmark ? "Bookmark restored" : "Trash restored", { description: bookmark?.title });
      } catch (error) {
        toast.error(bookmark ? "Could not restore bookmark" : "Could not restore all items", { description: error instanceof Error ? error.message : "Please try again." });
      } finally {
        router.refresh();
      }
    });
  };

  const confirmDelete = () => {
    startDelete(async () => {
      try {
        if (bookmark) {
          const result = await permanentlyDeleteBookmarkAction(bookmark.id);
          if (!result.ok) throw new Error(result.error);
        } else {
          if (hasCollections) {
            const result = await permanentlyDeleteAllCollectionsAction();
            if (!result.ok) throw new Error(result.error);
          }
          if (hasBookmarks) {
            await permanentlyDeleteAllTrashedBookmarksAction();
          }
        }
        setConfirmingDelete(false);
        toast.success(bookmark ? "Bookmark deleted permanently" : "Trash emptied", { description: bookmark?.title });
      } catch (error) {
        toast.error(bookmark ? "Could not delete bookmark" : "Could not empty Trash", { description: error instanceof Error ? error.message : "Please try again." });
      } finally {
        router.refresh();
      }
    });
  };

  return (
    <>
      <div className={`flex min-w-0 items-center gap-2 ${bookmark ? "flex-1" : "flex-wrap"}`}>
        <Button
          variant="outline"
          disabled={restoring || deleting}
          onClick={restore}
          className={`min-h-9 border-ctp-mauve/40 bg-ctp-mauve/10 px-3 py-1.5 text-xs text-ctp-mauve hover:border-ctp-mauve/60 hover:bg-ctp-mauve/20 ${bookmark ? "min-w-0 flex-1" : ""}`}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>{restoring ? "Restoring…" : bookmark ? "Restore" : "Restore all"}</span>
        </Button>
        <Button
          variant="outline"
          aria-label={bookmark ? `Delete ${bookmark.title} permanently` : "Delete all trashed items permanently"}
          disabled={restoring || deleting}
          onClick={() => setConfirmingDelete(true)}
          className={`min-h-9 border-ctp-red/40 bg-ctp-red/10 px-3 py-1.5 text-xs text-ctp-red hover:border-ctp-red/60 hover:bg-ctp-red/20 ${bookmark ? "min-w-0 flex-1" : ""}`}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>{bookmark ? "Delete" : "Delete all"}</span>
        </Button>
      </div>
      {confirmingDelete && (
        <EditorDialog title={bookmark ? "Delete bookmark permanently?" : "Delete everything in Trash permanently?"} onClose={() => setConfirmingDelete(false)}>
          <div className="space-y-4">
            {bookmark && <div className="rounded-md border border-ctp-surface1/60 bg-ctp-base/70 p-3">
              <p className="truncate text-sm font-medium text-ctp-text">{bookmark.title}</p>
              <p className="mt-0.5 truncate text-xs text-ctp-subtext0">{bookmark.url}</p>
            </div>}
            <p className="text-sm text-ctp-subtext1">
              {bookmark ? "This permanently deletes the bookmark and cannot be undone." : "This permanently deletes every trashed bookmark and collection. Bookmarks still inside collections become unfiled. This cannot be undone."}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                autoFocus
                disabled={deleting}
                onClick={() => setConfirmingDelete(false)}
              >
                Cancel
              </Button>
              <Button variant="destructive" disabled={deleting} onClick={confirmDelete}>
                {deleting ? "Deleting…" : "Delete permanently"}
              </Button>
            </div>
          </div>
        </EditorDialog>
      )}
    </>
  );
}
