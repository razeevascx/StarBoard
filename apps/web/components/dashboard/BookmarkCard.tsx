"use client";

import { use, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Globe2, Pencil, Trash2 } from "./pika-icons";
import { deleteBookmarkAction } from "@/app/dashboard/bookmarks/actions";
import { Button } from "@/components/hangry-ui/components/button";
import { Card, CardContent, CardFooter } from "@/components/hangry-ui/components/card";
import { toast } from "@/components/hangry-ui/components/toast";
import { collectionColor } from "@/lib/collection-colors";
import type { Collection, SavedBookmark } from "@/lib/library";
import type { Previewed } from "@/lib/preview";
import { BookmarkForm } from "./BookmarkForm";
import { EditorDialog } from "./EditorDialog";

export function BookmarkCard({ bookmark, collections, compact = false, selecting = false, selected = false, onSelect }: Readonly<{ bookmark: Previewed<SavedBookmark>; collections: Collection[]; compact?: boolean; selecting?: boolean; selected?: boolean; onSelect?: () => void }>) {
  const router = useRouter();
  const { ogImageUrl: imageUrl, faviconUrl } = use(bookmark.preview);
  const [imageFailed, setImageFailed] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const host = new URL(bookmark.url).hostname;
  const favicon = faviconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  const largeFavicon = faviconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
  const color = bookmark.collectionId ? collectionColor(bookmark.collectionId, bookmark.collectionColor) : null;

  const confirmRemove = () => {
    setError("");
    startTransition(async () => {
      try {
        const result = await deleteBookmarkAction(bookmark.id);
        if (!result.ok) throw new Error(result.error);
        setConfirmingDelete(false);
        toast.success("Moved to Trash", { description: bookmark.title });
        router.refresh();
      } catch {
        setError("Could not delete this bookmark.");
        toast.error("Could not delete bookmark", { description: "Please try again." });
      }
    });
  };

  return (
    <li className="group min-w-0">

      <Card onClick={(event) => { if (!selecting || !onSelect || (event.target as HTMLElement).closest("a,button,input")) return; onSelect(); }} className={`h-auto w-full min-w-0 max-w-full gap-0 overflow-hidden p-0 outline outline-1 outline-ctp-surface1/60 transition-colors hover:[--surface-stroke-top:color-mix(in_srgb,var(--accent)_65%,var(--border))] ${selected ? "ring-2 ring-ctp-mauve/70" : ""} ${selecting ? "cursor-pointer" : ""}`}>
        <div className={compact ? "hidden" : "relative aspect-[16/9] overflow-hidden rounded-md border border-ctp-surface1/60 bg-ctp-surface0/50 p-2"}>
          {imageUrl && !imageFailed ? (
            <Image src={imageUrl} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" unoptimized className="!inset-2 !h-[calc(100%-1rem)] !w-[calc(100%-1rem)] rounded-md border border-ctp-surface1/60 object-cover" onError={() => setImageFailed(true)} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-ctp-surface0 to-ctp-mantle text-ctp-subtext0">
              {!faviconFailed ? <Image src={largeFavicon} alt="" width={64} height={64} unoptimized className="size-16 object-contain" onError={() => setFaviconFailed(true)} /> : <Globe2 className="size-12 text-ctp-overlay0" aria-hidden="true" />}
              <span className="max-w-[85%] truncate text-xs font-medium">{host}</span>
            </div>
          )}
        </div>
        <CardContent className="flex min-w-0 flex-1 flex-col p-1">
          <h2 className="min-w-0 p-2 text-base font-semibold leading-snug"><a href={bookmark.url} target="_blank" rel="noopener noreferrer" title={bookmark.title} className="inline-flex min-w-0 max-w-full items-center gap-1 text-ctp-text hover:text-ctp-mauve">
            {!faviconFailed ? <Image src={favicon} alt="" width={20} height={20} unoptimized className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 object-contain" onError={() => setFaviconFailed(true)} /> : <Globe2 className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />}
            <span aria-hidden="true" className="text-ctp-surface1">|</span>
            <span className="min-w-0 flex-1 truncate">{bookmark.title}</span>
            <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
          </a></h2>
          {bookmark.description && <p className="mt-2 min-w-0 break-words line-clamp-2 text-sm leading-relaxed text-ctp-subtext0">{bookmark.description}</p>}
          {error && <p role="alert" className="mt-2 text-xs text-ctp-red">{error}</p>}
        </CardContent>
        <CardFooter className="mt-auto flex-wrap justify-between gap-x-1 gap-y-1 border-border/60 px-2 py-1 pt-1">
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {selecting && <label className="inline-flex shrink-0 cursor-pointer items-center px-2.5 py-1">
              <input type="checkbox" checked={selected} onChange={onSelect} aria-label={`Select ${bookmark.title}`} className="size-4 cursor-pointer accent-ctp-mauve" />
            </label>}
          {bookmark.collectionId && bookmark.collectionName && color ? (
            <Link href={`/dashboard/collections/${bookmark.collectionId}`} className="min-w-0 max-w-[70%] truncate rounded-md border px-2.5 py-1 text-xs font-medium hover:opacity-80" style={{ color, backgroundColor: `${color}1f`, borderColor: `${color}55` }}>
              {bookmark.collectionName}
            </Link>
          ) : <span className="text-xs text-ctp-overlay0">Unfiled</span>}
          </div>
          <div className="flex shrink-0 items-center gap-0">
            <button type="button" aria-label={`Edit ${bookmark.title}`} title="Edit bookmark" onClick={() => setEditing(true)} className="shrink-0 rounded p-2 text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text">
              <Pencil className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />
            </button>
            <button type="button" aria-label={`Delete ${bookmark.title}`} title="Move to Trash" disabled={pending} onClick={() => setConfirmingDelete(true)} className="shrink-0 rounded p-2 text-ctp-subtext0 hover:bg-ctp-red/10 hover:text-ctp-red disabled:opacity-50">
              <Trash2 className="size-5 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />
            </button>
          </div>
        </CardFooter>
      </Card>
      {editing && (
        <EditorDialog title="Edit bookmark" onClose={() => setEditing(false)}>
          <BookmarkForm bookmark={bookmark} collections={collections} onSaved={() => setEditing(false)} />
        </EditorDialog>
      )}
      {confirmingDelete && (
        <EditorDialog title="Move bookmark to Trash?" onClose={() => setConfirmingDelete(false)}>
          <div className="space-y-4">
            <div className="rounded-md border border-ctp-surface1/60 bg-ctp-base/70 p-3">
              <p className="truncate text-sm font-medium text-ctp-text">{bookmark.title}</p>
              <p className="mt-0.5 truncate text-xs text-ctp-subtext0">{bookmark.url}</p>
            </div>
            <p className="text-sm text-ctp-subtext1">
              You can restore this bookmark later from Trash.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" autoFocus disabled={pending} onClick={() => setConfirmingDelete(false)}>
                Cancel
              </Button>
              <Button variant="destructive" disabled={pending} onClick={confirmRemove}>
                {pending ? "Moving…" : "Move to Trash"}
              </Button>
            </div>
          </div>
        </EditorDialog>
      )}
    </li>
  );
}

export function BookmarkCardFallback({ compact = false }: { compact?: boolean }) {
  return (
    <li aria-hidden="true" className="min-w-0">
      <Card className="h-auto w-full min-w-0 max-w-full gap-0 overflow-hidden p-0">
        {!compact && <div className="aspect-[16/9] animate-pulse bg-ctp-surface0/50" />}
        <CardContent className="flex min-w-0 flex-1 flex-col p-1">
          <div className="m-2 h-5 w-3/4 animate-pulse rounded bg-ctp-surface0/50" />
          <div className="mx-2 mt-2 h-8 animate-pulse rounded bg-ctp-surface0/40" />
        </CardContent>
        <CardFooter className="mt-auto flex-wrap justify-between gap-x-1 gap-y-1 border-border/60 px-2 py-1 pt-1">
          <div className="h-6 w-20 animate-pulse rounded bg-ctp-surface0/50" />
          <div className="flex gap-1">
            <div className="size-9 animate-pulse rounded bg-ctp-surface0/50" />
            <div className="size-9 animate-pulse rounded bg-ctp-surface0/50" />
          </div>
        </CardFooter>
      </Card>
    </li>
  );
}
