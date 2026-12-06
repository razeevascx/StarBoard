"use client";

import { useId, useState } from "react";
import { FileUp, Puzzle, Upload } from "./pika-icons";
import { InstallButton } from "@/components/InstallButton";
import { Button } from "@/components/hangry-ui/components/button";
import type { DuplicateHandling } from "@/lib/import-duplicates";
import { BookmarkImport } from "./BookmarkImport";
import { ExtensionBookmarkImport } from "./ExtensionBookmarkImport";

export function BookmarkImportOptions() {
  const id = useId();
  const [method, setMethod] = useState<"file" | "extension" | null>(null);
  const [duplicateHandling, setDuplicateHandling] = useState<DuplicateHandling>("skip");
  const [selectedCount, setSelectedCount] = useState(0);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex w-full flex-1 flex-col gap-4 border-t border-ctp-surface1 pt-4">
      <p className="text-sm leading-6 text-ctp-subtext0">Load from Chrome with the extension, choose items, then import.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button id={`${id}-file-title`} disabled={busy} variant={method === "file" ? "primary" : "outline"} aria-expanded={method === "file"} aria-controls={`${id}-file-panel`} onClick={() => setMethod("file")} className="min-h-9 px-3 py-1 text-xs">
          <FileUp className="size-3.5" aria-hidden="true" />
          Import from file
        </Button>
        <Button id={`${id}-extension-title`} disabled={busy} variant={method === "extension" ? "primary" : "outline"} aria-expanded={method === "extension"} aria-controls={`${id}-extension-panel`} onClick={() => setMethod("extension")} className="min-h-9 px-3 py-1 text-xs">
          <Puzzle className="size-3.5" aria-hidden="true" />
          Import from extension
        </Button>
      </div>
      <section id={`${id}-file-panel`} hidden={method !== "file"} aria-labelledby={`${id}-file-title`} className="w-full">
        <p className="mt-1 text-sm leading-6 text-ctp-subtext0">Export bookmarks as HTML from your browser’s bookmark manager, then choose the file below. Folders are preserved.</p>
        <BookmarkImport titleId={`${id}-file-title`} formId={`${id}-import-form`} duplicateHandling={duplicateHandling} onSelectionChange={setSelectedCount} onBusyChange={setBusy} />
      </section>
      <section id={`${id}-extension-panel`} hidden={method !== "extension"} aria-labelledby={`${id}-extension-title`} className="w-full">
        <p className="mt-1 text-sm leading-6 text-ctp-subtext0">Install the StarBoard extension from the extension link and reload this page.</p>
        <ol className="my-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-ctp-subtext1">
          <li>Install Starboard in Chrome or Firefox and open a new tab.</li>
          <li>Open the extension’s account panel and sign in with the same account you use here.</li>
          <li>Select <strong>Enable sync</strong> and allow bookmark access. If already enabled, select <strong>Sync bookmarks</strong>.</li>
        </ol>
        <ExtensionBookmarkImport formId={`${id}-extension-form`} duplicateHandling={duplicateHandling} onSelectionChange={setSelectedCount} onBusyChange={setBusy} />
        <div className="mt-3"><InstallButton variant="secondary">Get the extension</InstallButton></div>
      </section>
      <div className="mt-auto border-t border-ctp-surface1 pt-4">
        <fieldset disabled={busy} aria-describedby={`${id}-duplicates-help`}>
          <legend className="text-sm font-medium">Duplicate handling</legend>
          <p id={`${id}-duplicates-help`} className="mt-1 text-sm leading-6 text-ctp-subtext0">Applies when a bookmark URL already exists in your library (after normalizing the link).</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {([ ["skip", "Skip duplicates"], ["replace", "Replace"], ["keep", "Keep both"] ] as const).map(([value, label]) => (
              <label key={value} className={`flex min-h-9 cursor-pointer items-center gap-2 rounded-md border px-2 text-xs ${duplicateHandling === value ? "border-ctp-mauve bg-ctp-mauve/10 text-ctp-mauve" : "border-ctp-surface1 text-ctp-subtext1"}`}>
                <input type="radio" name={`${id}-duplicates`} value={value} checked={duplicateHandling === value} onChange={() => setDuplicateHandling(value)} className="accent-ctp-mauve" />{label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-2 flex items-center justify-end border-t border-ctp-surface1 pt-2">
          <Button type="submit" form={method === "extension" ? `${id}-extension-form` : `${id}-import-form`} disabled={busy || !method || selectedCount === 0} className="min-h-9 w-full px-4 py-1 text-xs">
            <Upload className="size-3.5" aria-hidden="true" />
            {busy ? "Importing…" : "Import selected"}
          </Button>
        </div>
      </div>
    </div>
  );
}
