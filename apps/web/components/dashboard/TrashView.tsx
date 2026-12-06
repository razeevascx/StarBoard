"use client";

import { useState } from "react";
import { Trash2, List, Search } from "lucide-react";
import type { SavedBookmark } from "@/lib/library";
import { Card } from "@/components/hangry-ui/components/card";
import { TrashActions } from "./TrashActions";

export function TrashView({ bookmarks }: { bookmarks: Pick<SavedBookmark, "id" | "title" | "url">[] }) {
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
  const filtered = bookmarks.filter((bookmark) => `${bookmark.title} ${bookmark.url}`.toLowerCase().includes(query));

  return <>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ctp-surface1/40 pb-4">
      <h1 className="mr-auto flex w-full shrink-0 items-center gap-2 sm:w-auto text-lg font-medium text-ctp-text"><Trash2 className="size-5 text-ctp-mauve" aria-hidden="true" />Trash</h1>
      <label className="flex min-h-11 min-w-0 basis-full flex-1 items-center gap-2 rounded-md border border-ctp-surface1 bg-ctp-base px-3 sm:basis-48 sm:max-w-64">
        <Search className="size-4 shrink-0 text-ctp-subtext0" aria-hidden="true" />
        <input type="search" aria-label="Search trash" placeholder="Search trash…" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" />
      </label>
      <button type="button" aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()); }} className="min-h-11 shrink-0 rounded-md border border-ctp-surface1 px-4 text-sm text-ctp-subtext1 hover:bg-ctp-surface0">{selecting ? "Done" : "Select"}</button>
      <div role="group" aria-label="Trash view" className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-ctp-surface1 p-1">
        {([3, 4] as const).map((columns) => (
          <button key={columns} type="button" title={`${columns}-column grid`} aria-label={`${columns}-column grid`} aria-pressed={view === columns} onClick={() => setView(columns)} className={`rounded p-2 ${view === columns ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {Array.from({ length: columns }, (_, column) => [0, 1].map((row) => <rect key={`${column}-${row}`} x={2 + column * (20 / columns)} y={3 + row * 10} width={20 / columns - 2} height={8} rx={0.75} />))}
            </svg>
          </button>
        ))}
        <button type="button" title="List view" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded p-2 ${view === "list" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext0 hover:bg-ctp-surface0"}`}><List className="size-4" aria-hidden="true" /></button>
      </div>

    </div>
    {bookmarks.length > 0 && <div className="mt-4 flex justify-end"><TrashActions /></div>}
    {selecting && <div className="mt-4 flex items-center gap-3 text-sm text-ctp-subtext1">
      <span>{selected.size} selected</span>
      <button type="button" onClick={() => setSelected(new Set(filtered.map((item) => item.id)))} className="text-ctp-mauve">Select all shown</button>
      <button type="button" onClick={() => setSelected(new Set())} className="text-ctp-subtext0">Clear</button>
    </div>}
    {filtered.length ? <ul className={`mt-6 grid gap-4 ${view === 3 ? "sm:grid-cols-2 xl:grid-cols-3" : view === 4 ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
      {filtered.map((bookmark) => <li key={bookmark.id} className="min-w-0">
        <Card size="sm" className={`h-full max-w-none gap-4 ${view === "list" ? "sm:flex-row sm:items-center sm:justify-between" : "flex-col"}`}>
          {selecting && <input type="checkbox" checked={selected.has(bookmark.id)} onChange={() => toggleSelected(bookmark.id)} aria-label={`Select ${bookmark.title}`} className="size-4 shrink-0 accent-ctp-mauve" />}
          <div className="min-w-0"><h2 title={bookmark.title} className="truncate text-[15px] font-semibold text-ctp-text">{bookmark.title}</h2><p className="mt-1 truncate text-xs text-ctp-subtext0">{bookmark.url}</p></div>
          <div className="mt-auto shrink-0"><TrashActions bookmark={bookmark} /></div>
        </Card>
      </li>)}
    </ul> : <p role="status" className="py-12 text-center text-sm text-ctp-subtext0">{bookmarks.length ? "No bookmarks match your search." : "No removed bookmarks."}</p>}

  </>;
}
