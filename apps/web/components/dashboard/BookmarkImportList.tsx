"use client";

import { ChevronDown, Folder } from "./pika-icons";
import type { ImportedBookmark, ImportedFolder } from "@/lib/library";

export function BookmarkImportList({ items, folders, selected, onSelectionChange }: Readonly<{
  items: ImportedBookmark[];
  folders: ImportedFolder[];
  selected: Set<string>;
  onSelectionChange: (next: Set<string>) => void;
}>) {
  const groups = [...folders.map((folder) => ({ key: folder.sourceId, label: folder.name, items: items.filter((item) => item.folderSourceId === folder.sourceId) })), { key: "uncategorized", label: "Uncategorized", items: items.filter((item) => !item.folderSourceId) }].filter((group) => group.items.length);
  return <div className="-mt-1 w-full min-w-0 max-h-64 space-y-2 overflow-y-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {groups.map((group, index) => <details key={group.key} open className={`group/folder w-full min-w-0 ${index ? "border-t border-ctp-surface1 pt-2" : ""}`}>
      <summary className="flex min-h-10 w-full cursor-pointer list-none items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-ctp-surface0 focus-visible:outline-2 focus-visible:outline-ctp-mauve [&::-webkit-details-marker]:hidden">
        <Folder className="size-4 shrink-0 text-ctp-mauve" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{group.label}</span>
        <ChevronDown className="size-4 shrink-0 transition-transform group-open/folder:rotate-180" aria-hidden="true" />
      </summary>
      <div className="mt-1 space-y-1 pl-3">
        {group.items.map((item) => <label key={item.sourceId} className="flex w-full min-w-0 min-h-12 items-start gap-3 rounded-md border border-ctp-surface1/60 p-2 hover:bg-ctp-surface0/50">
          <input type="checkbox" className="mt-1 size-4 appearance-none rounded-md border border-ctp-overlay0 bg-transparent checked:border-ctp-mauve checked:bg-ctp-mauve focus-visible:outline-2 focus-visible:outline-ctp-mauve" checked={selected.has(item.sourceId)} onChange={(event) => { const next = new Set(selected); if (event.target.checked) next.add(item.sourceId); else next.delete(item.sourceId); onSelectionChange(next); }} />
          <span className="min-w-0 flex-1 text-sm"><span className="block truncate">{item.title}</span><span className="block truncate text-xs text-ctp-subtext0">{item.url}</span></span>
        </label>)}
      </div>
    </details>)}
  </div>;
}
