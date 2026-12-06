"use client";

import { useState } from "react";
import { Folder, List, Search } from "lucide-react";
import type { Collection } from "@/lib/library";
import { FolderCard } from "./FolderCard";
import { collectionColor } from "@/lib/collection-colors";
import { CreateButton } from "./CreateButton";

export function CollectionsView({ collections }: { collections: Collection[] }) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<3 | 4 | "list">(3);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggleSelected = (id: string) => setSelected((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const query = search.trim().toLowerCase();
  const filtered = collections.filter((collection) => (query || !collection.parentId) && `${collection.name} ${collection.description ?? ""}`.toLowerCase().includes(query));

  return <>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ctp-surface1/40 pb-4">
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 sm:w-auto text-lg font-medium text-ctp-text"><Folder className="size-5 text-ctp-mauve" aria-hidden="true" />Collections</h1>
      <label className="flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-48 sm:max-w-64">
        <Search className="size-4 shrink-0 text-ctp-subtext0" aria-hidden="true" />
        <input type="search" aria-label="Search collections" placeholder="Search collections…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" />
      </label>
      <button type="button" aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()); }} className="min-h-11 shrink-0 rounded-md border border-ctp-surface1 px-4 text-sm text-ctp-subtext1 hover:bg-ctp-surface0">{selecting ? "Done" : "Select"}</button>
      <div role="group" aria-label="Collection view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1">
        {([3, 4] as const).map((columns) => (
          <button key={columns} type="button" title={`${columns}-column grid`} aria-label={`${columns}-column grid`} aria-pressed={view === columns} onClick={() => setView(columns)} className={`rounded p-2 ${view === columns ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {Array.from({ length: columns }, (_, column) => [0, 1].map((row) => <rect key={`${column}-${row}`} x={2 + column * (20 / columns)} y={3 + row * 10} width={20 / columns - 2} height={8} rx={0.75} />))}
            </svg>
          </button>
        ))}
        <button type="button" title="List view" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button>
      </div>
      <CreateButton collections={collections} collectionOnly />
    </div>
    {selecting && <div className="mt-4 flex items-center gap-3 text-sm text-ctp-subtext1">
      <span>{selected.size} selected</span>
      <button type="button" onClick={() => setSelected(new Set(filtered.map((item) => item.id)))} className="text-ctp-mauve">Select all shown</button>
      <button type="button" onClick={() => setSelected(new Set())} className="text-ctp-subtext0">Clear</button>
    </div>}
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === 3 ? "sm:grid-cols-2 xl:grid-cols-3" : view === 4 ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
      {filtered.map((collection) => <li key={collection.id}><FolderCard selection={selecting && <input type="checkbox" checked={selected.has(collection.id)} onChange={() => toggleSelected(collection.id)} aria-label={`Select ${collection.name}`} className="size-4 accent-ctp-mauve" />} href={`/dashboard/collections/${collection.id}`} name={collection.name} description={collection.description} bookmarkCount={collection.bookmarkCount} color={collectionColor(collection.id, collection.color)} /></li>)}
    </ul> : <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{collections.length ? "No collections match your search." : "No collections yet. Add your first collection to get started."}</p>}

  </>;
}
