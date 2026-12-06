"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, ExternalLink, Globe2, Grid, Trash2, List, Search } from "./pika-icons";
import type { Collection, SavedBookmark } from "@/lib/library";
import { collectionColor } from "@/lib/collection-colors";
import { Card, CardContent, CardFooter } from "@/components/hangry-ui/components/card";
import { TrashActions } from "./TrashActions";
import { TrashCollectionActions } from "./TrashCollectionActions";
import { FolderIllustration } from "./FolderCard";

export function TrashView({ bookmarks, collections }: { bookmarks: Pick<SavedBookmark, "id" | "title" | "url" | "description">[]; collections: Collection[] }) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggleSelected = (id: string) => setSelected((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const query = search.trim().toLowerCase();
  const filtered = bookmarks.filter((bookmark) => `${bookmark.title} ${bookmark.url}`.toLowerCase().includes(query));
  const filteredCollections = collections.filter((item) => `${item.name} ${item.description ?? ""}`.toLowerCase().includes(query));

  return <>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ctp-surface1/40 pb-4 lg:flex-nowrap">
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 text-lg font-medium text-ctp-text sm:w-auto"><Trash2 className="size-5 text-ctp-mauve" aria-hidden="true" />Trash</h1>
      <label className="mx-auto flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-[min(24rem,100%)] sm:max-w-md lg:basis-0">
        <Search className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-subtext0" aria-hidden="true" />
        <input type="search" aria-label="Search trash" placeholder="Search trash…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" />
      </label>
      <button type="button" aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()); }} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 px-4 text-sm text-ctp-subtext1 hover:bg-ctp-surface0"><Check className="size-4 rounded-md bg-ctp-surface0" aria-hidden="true" />{selecting ? "Done" : "Select"}</button>
      <div role="group" aria-label="Trash view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1">
        <button type="button" title="Grid view" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`rounded p-2 ${view === "grid" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><Grid className="size-4" aria-hidden="true" /></button>
        <button type="button" title="List view" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button>
      </div>

    </div>
    {bookmarks.length + collections.length > 0 && <div className="mt-4 flex justify-end"><TrashActions hasBookmarks={bookmarks.length > 0} hasCollections={collections.length > 0} /></div>}
    {filteredCollections.length > 0 && <section aria-label="Trashed collections" className="mt-6"><h2 className="mb-4 text-sm font-medium text-ctp-subtext1">Collections</h2><ul className={`grid gap-4 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}>
      {filteredCollections.map((item) => <li key={item.id}><Card className="h-full max-w-none gap-0 p-0"><CardContent className="flex flex-1 flex-col items-center justify-center px-4 py-3 text-center"><FolderIllustration color={collectionColor(item.id, item.color)} /><h3 className="max-w-full truncate text-base font-semibold text-ctp-text">{item.name}</h3><p className="text-xs text-ctp-subtext0">{item.bookmarkCount} {item.bookmarkCount === 1 ? "bookmark" : "bookmarks"}</p></CardContent><CardFooter className="border-border/60 px-2 py-1 pt-1"><TrashCollectionActions collection={item} /></CardFooter></Card></li>)}
    </ul></section>}
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}>
      {filtered.map((bookmark) => <TrashCard key={bookmark.id} bookmark={bookmark} compact={view === "list"} selecting={selecting} selected={selected.has(bookmark.id)} onSelect={() => toggleSelected(bookmark.id)} />)}
    </ul> : !filteredCollections.length && <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{bookmarks.length || collections.length ? "No items match your search." : "Trash is empty."}</p>}

  </>;
}

function TrashCard({ bookmark, compact, selecting, selected, onSelect }: { bookmark: Pick<SavedBookmark, "id" | "title" | "url" | "description">; compact: boolean; selecting: boolean; selected: boolean; onSelect: () => void }) {
  const cardRef = useRef<HTMLLIElement>(null);
  const requestedPreview = useRef(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);
  const host = new URL(bookmark.url).hostname;
  const favicon = faviconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  const largeFavicon = faviconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;

  useEffect(() => {
    if (requestedPreview.current || !cardRef.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting || requestedPreview.current) return;
      requestedPreview.current = true;
      observer.disconnect();
      void fetch(`/api/bookmarks/${bookmark.id}/preview`, { credentials: "same-origin" })
        .then((response) => response.ok ? response.json() as Promise<{ ogImageUrl: string | null; faviconUrl: string | null }> : null)
        .then((preview) => {
          if (!preview) return;
          setImageUrl(preview.ogImageUrl);
          setFaviconUrl(preview.faviconUrl);
          setFaviconFailed(false);
        }).catch(() => {});
    }, { rootMargin: "250px" });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [bookmark.id]);

  return <li ref={cardRef} className="group min-w-0">
    <Card onClick={(event) => { if (selecting && !(event.target as HTMLElement).closest("a,button,input")) onSelect(); }} className={`h-full max-w-none gap-0 overflow-hidden p-0 outline outline-1 outline-ctp-surface1/60 transition-colors hover:[--surface-stroke-top:color-mix(in_srgb,var(--accent)_65%,var(--border))] ${selected ? "ring-2 ring-ctp-mauve/70" : ""} ${selecting ? "cursor-pointer" : ""}`}>
      <div className={compact ? "hidden" : "relative aspect-[16/9] overflow-hidden rounded-md border border-ctp-surface1/60 bg-ctp-surface0/50 p-2"}>
        {imageUrl && !imageFailed ? <Image src={imageUrl} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" unoptimized className="!inset-2 !h-[calc(100%-1rem)] !w-[calc(100%-1rem)] rounded-md border border-ctp-surface1/60 object-cover" onError={() => setImageFailed(true)} /> : <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-ctp-surface0 to-ctp-mantle text-ctp-subtext0">
          {!faviconFailed ? <Image src={largeFavicon} alt="" width={64} height={64} unoptimized className="size-16 object-contain" onError={() => setFaviconFailed(true)} /> : <Globe2 className="size-12 text-ctp-overlay0" aria-hidden="true" />}
          <span className="max-w-[85%] truncate text-xs font-medium">{host}</span>
        </div>}
      </div>
      <CardContent className="flex flex-1 flex-col p-1">
        <h2 className="p-2 text-base font-semibold leading-snug"><a href={bookmark.url} target="_blank" rel="noopener noreferrer" title={bookmark.title} className="inline-flex max-w-full items-center gap-1 text-ctp-text hover:text-ctp-mauve">
          {!faviconFailed ? <Image src={favicon} alt="" width={20} height={20} unoptimized className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 object-contain" onError={() => setFaviconFailed(true)} /> : <Globe2 className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1" aria-hidden="true" />}
          <span aria-hidden="true" className="text-ctp-surface1">|</span><span className="truncate">{bookmark.title}</span><ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
        </a></h2>
        {bookmark.description && <p className="px-2 pb-2 line-clamp-2 text-sm leading-relaxed text-ctp-subtext0">{bookmark.description}</p>}
      </CardContent>
      <CardFooter className="mt-auto gap-2 border-border/60 px-2 py-1 pt-1">
        {selecting && <label className="inline-flex cursor-pointer items-center px-2.5 py-1"><input type="checkbox" checked={selected} onChange={onSelect} aria-label={`Select ${bookmark.title}`} className="size-4 cursor-pointer accent-ctp-mauve" /></label>}
        <TrashActions bookmark={bookmark} />
      </CardFooter>
    </Card>
  </li>;
}
