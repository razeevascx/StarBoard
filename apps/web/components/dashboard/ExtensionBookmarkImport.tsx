"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { ImportedBookmark, ImportedFolder } from "@/lib/library";
import type { DuplicateHandling } from "@/lib/import-duplicates";

const EXTENSION_IDS = ["nfmhdppbjkdemgmomoclfnmcndhnfgcg", "starboard@razeev.com"];
const EXTENSION_UNAVAILABLE = "EXTENSION_UNAVAILABLE";

type ExtensionResponse = { ok: boolean; error?: string; bookmarks?: ImportedBookmark[]; folders?: ImportedFolder[] };

function requestBookmarks(): Promise<ExtensionResponse> {
  return new Promise((resolve, reject) => {
    const runtime = (window as Window & { chrome?: { runtime?: { sendMessage?: (id: string, message: unknown, callback: (response?: ExtensionResponse) => void) => void; lastError?: { message?: string } } } }).chrome?.runtime;
    if (!runtime?.sendMessage) { reject(new Error(EXTENSION_UNAVAILABLE)); return; }
    let remaining = EXTENSION_IDS.length;
    let lastError = EXTENSION_UNAVAILABLE;
    for (const extensionId of EXTENSION_IDS) {
      try {
        runtime.sendMessage(extensionId, { type: "STARBOARD_GET_BOOKMARKS" }, (response) => {
          if (response?.ok) { resolve(response); return; }
          lastError = response?.error || lastError;
          remaining -= 1;
          if (!remaining) reject(new Error(lastError));
        });
      } catch (error) {
        lastError = error instanceof Error ? error.message : lastError;
        remaining -= 1;
        if (!remaining) reject(new Error(lastError));
      }
    }
  });
}

export function ExtensionBookmarkImport({ formId, duplicateHandling, onSelectionChange, onBusyChange }: Readonly<{ formId: string; duplicateHandling: DuplicateHandling; onSelectionChange: (count: number) => void; onBusyChange: (busy: boolean) => void }>) {
  const [items, setItems] = useState<ImportedBookmark[]>([]);
  const [folders, setFolders] = useState<ImportedFolder[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState("Loading bookmarks from the extension…");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  const updateSelection = useCallback((next: Set<string>) => { setSelected(next); onSelectionChange(next.size); }, [onSelectionChange]);
  useEffect(() => {
    let active = true;
    requestBookmarks().then((response) => {
      if (!active) return;
      const nextItems = response.bookmarks ?? [];
      setItems(nextItems); setFolders(response.folders ?? []); updateSelection(new Set(nextItems.map((item) => item.sourceId)));
      setStatus(nextItems.length ? `${nextItems.length} bookmarks found.` : "No browser bookmarks found.");
    }).catch((cause: unknown) => { if (active) { setError(cause instanceof Error && cause.message !== EXTENSION_UNAVAILABLE ? cause.message : ""); setStatus(""); updateSelection(new Set()); } }).finally(() => { if (active) { setBusy(false); onBusyChange(false); } });
    return () => { active = false; };
  }, [onBusyChange, updateSelection]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected.size || busy) return;
    onBusyChange(true); setBusy(true); setError("");
    try {
      const response = await fetch("/api/bookmarks/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookmarks: items.filter((item) => selected.has(item.sourceId)), folders, duplicateHandling }) });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "Import failed. Please retry.");
      setStatus(`Imported ${result.imported} bookmarks.`); updateSelection(new Set());
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Import failed."); }
    finally { setBusy(false); onBusyChange(false); }
  }

  return <form id={formId} onSubmit={submit} className="mt-5 space-y-4" aria-busy={busy}>
    <p role="status" className="text-sm text-ctp-subtext0">{status}</p>
    {items.length > 0 && <fieldset disabled={busy} className="space-y-3"><legend className="mb-2 text-sm">Choose bookmarks ({selected.size} selected)</legend><label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={selected.size === items.length} onChange={(event) => updateSelection(new Set(event.target.checked ? items.map((item) => item.sourceId) : []))} />Select all</label><div className="max-h-64 space-y-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{items.map((item) => <label key={item.sourceId} className="flex min-h-12 items-start gap-3 rounded-md p-2 hover:bg-ctp-surface0/50"><input type="checkbox" className="mt-1" checked={selected.has(item.sourceId)} onChange={(event) => { const next = new Set(selected); if (event.target.checked) next.add(item.sourceId); else next.delete(item.sourceId); updateSelection(next); }} /><span className="min-w-0 text-sm"><span className="block truncate">{item.title}</span><span className="block truncate text-xs text-ctp-subtext0">{item.url}</span></span></label>)}</div></fieldset>}
    <p role="alert" className="text-sm text-ctp-red">{error}</p>
  </form>;
}
