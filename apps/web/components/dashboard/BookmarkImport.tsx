"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "./pika-icons";
import { parseBookmarkHtml } from "@/lib/bookmark-html";
import type { DuplicateHandling } from "@/lib/import-duplicates";
import { Card } from "@/components/hangry-ui/components/card";
import { BookmarkImportList } from "./BookmarkImportList";

type ImportData = Awaited<ReturnType<typeof parseBookmarkHtml>>;

export function BookmarkImport({ titleId, formId, duplicateHandling, onSelectionChange, onBusyChange }: {
  titleId: string;
  formId: string;
  duplicateHandling: DuplicateHandling;
  onSelectionChange: (count: number) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const id = useId();
  const router = useRouter();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [data, setData] = useState<ImportData | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const importId = useRef("");

  function changeBusy(value: boolean) { setBusy(value); onBusyChange(value); }
  function select(next: Set<string>) { setSelected(next); onSelectionChange(next.size); }

  async function load(file?: File) {
    setError(""); setStatus(""); setData(null); select(new Set());
    setFileName(file?.name ?? "");
    if (!file) return;
    changeBusy(true);
    try {
      if (!file.size || file.size > 10 * 1024 * 1024) throw new Error("Choose an HTML bookmark file smaller than 10 MB.");
      const parsed = await parseBookmarkHtml(await file.text());
      importId.current = crypto.randomUUID();
      setData(parsed);
      select(new Set(parsed.bookmarks.map((item) => item.sourceId)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to read this file.");
    } finally { changeBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !data || !selected.size) return;
    setError(""); setStatus(""); changeBusy(true);
    let imported = 0;
    try {
      async function send(bookmarks: ImportData["bookmarks"], folders: ImportData["folders"]) {
        const response = await fetch("/api/bookmarks/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookmarks, folders, duplicateHandling }) });
        const result = await response.json().catch(() => null);
        if (!response.ok) throw new Error(result?.error || "Import failed. Please retry.");
        return Number(result?.imported ?? 0);
      }
      const items = data.bookmarks.filter((item) => selected.has(item.sourceId)).map((item) => ({ ...item, sourceId: `${importId.current}:${item.sourceId}` }));
      const needed = new Set(items.map((item) => item.folderSourceId));
      const byId = new Map(data.folders.map((folder) => [folder.sourceId, folder]));
      for (const sourceId of needed) {
        const parent = sourceId ? byId.get(sourceId)?.parentSourceId : null;
        if (parent) needed.add(parent);
      }
      const folders = data.folders.filter((folder) => needed.has(folder.sourceId));
      for (let i = 0; i < folders.length; i += 500) await send([], folders.slice(i, i + 500));
      for (let i = 0; i < items.length; i += 500) {
        imported += await send(items.slice(i, i + 500), []);
        setStatus(`Processed ${Math.min(i + 500, items.length)} of ${items.length} selected bookmarks…`);
      }
      setStatus(`Imported ${imported} bookmarks.${duplicateHandling === "skip" ? ` Skipped ${items.length - imported} duplicates.` : ""}`);
      select(new Set());
    } catch (cause) {
      setStatus("");
      setError(`${imported ? `${imported} bookmarks were imported. ` : ""}${cause instanceof Error ? cause.message : "Import failed."}`);
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally { changeBusy(false); router.refresh(); }
  }

  return <form id={formId} onSubmit={submit} className="mt-5 w-full space-y-4" aria-labelledby={titleId} aria-busy={busy}>
    {!fileName ? <Card size="sm" className={`max-w-none border bg-ctp-base/40 transition-colors ${dragging ? "border-ctp-mauve bg-ctp-mauve/10" : "border-dashed border-ctp-surface1"}`}>
      <label
        htmlFor={`${id}-file`}
        onDragOver={(event) => { event.preventDefault(); if (!busy) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); void load(event.dataTransfer.files[0]); }}
        className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-md px-4 py-4 text-center focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ctp-mauve"
      >
        <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-ctp-surface0 text-ctp-text">
          <Upload className="size-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="text-base font-semibold text-ctp-text">Drop your file here</span>
        <span className="mt-1 text-xs text-ctp-subtext0">HTML bookmark file, up to 10 MB</span>
        <span className="mt-3 inline-flex min-h-9 items-center justify-center rounded-md bg-ctp-surface0 px-3 py-1.5 text-xs font-semibold text-ctp-text transition-colors hover:bg-ctp-surface1">Choose bookmark file</span>
      </label>
    </Card> : <Card size="sm" className="max-w-none border border-ctp-surface1 bg-ctp-base/40 !p-1">
      <div className="flex items-center justify-between gap-1 px-1 py-0.5">
        <span className="min-w-0 truncate text-[11px] text-ctp-text" title={fileName}>{fileName}</span>
        <label htmlFor={`${id}-file`} className="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-ctp-mauve hover:bg-ctp-surface0 focus-within:outline-2 focus-within:outline-ctp-mauve">Choose another file</label>
      </div>
    </Card>}
      <input id={`${id}-file`} name="bookmarks" type="file" accept=".html,.htm,text/html" disabled={busy} aria-describedby={`${id}-help`} onChange={(event) => void load(event.target.files?.[0])} className="sr-only" />
      <p id={`${id}-help`} className="sr-only">Up to 10 MB.</p>
    {data && <fieldset disabled={busy} className="w-full min-w-0 space-y-3">
      <legend className="mb-2 text-sm">Choose bookmarks ({selected.size} selected)</legend>
      <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" className="size-4 appearance-none rounded-md border border-ctp-overlay0 bg-transparent checked:border-ctp-mauve checked:bg-ctp-mauve focus-visible:outline-2 focus-visible:outline-ctp-mauve" checked={selected.size === data.bookmarks.length} onChange={(event) => select(new Set(event.target.checked ? data.bookmarks.map((item) => item.sourceId) : []))} />Select all</label>
      <BookmarkImportList items={data.bookmarks} folders={data.folders} selected={selected} onSelectionChange={select} />
      {data.skipped > 0 && <p className="text-xs text-ctp-subtext0">{data.skipped} unsupported links excluded.</p>}
    </fieldset>}
    <p role="status" className="text-sm text-ctp-green">{status}</p>
    <p ref={errorRef} role="alert" tabIndex={-1} className="text-sm text-ctp-red">{error}</p>
  </form>;
}
