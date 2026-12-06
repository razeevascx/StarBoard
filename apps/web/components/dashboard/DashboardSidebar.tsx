"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bookmark, ChevronRight, Folder, PanelLeftClose, Plus, Trash2, Upload } from "./pika-icons";
import { Sheet } from "@/components/hangry-ui/components/sheet";
import { BookmarkImportOptions } from "./BookmarkImportOptions";
import { BookmarkForm } from "./BookmarkForm";
import { EditorDialog } from "./EditorDialog";
import { ModelContextProtocolDark } from "@ridemountainpig/svgl-react";
import { Brand } from "@/components/Brand";
import { UserMenu } from "@/components/UserMenu";
import { collectionColor } from "@/lib/collection-colors";
import type { Collection } from "@/lib/library";

const menuSections = [
  {
    label: "Main menu",
    items: [
      { label: "Bookmarks", href: "/dashboard/bookmarks", icon: Bookmark },
      { label: "Collections", href: "/dashboard/collections", icon: Folder },
      { label: "Trash", href: "/dashboard/trash", icon: Trash2 },
    ],
  },
];

export function DashboardSidebar({
  collections,
  id,
  onClose,
  mobile = false,
}: Readonly<{
  collections: Collection[];
  id?: string;
  onClose?: () => void;
  mobile?: boolean;
}>) {
  const pathname = usePathname();
  const [creatingBookmark, setCreatingBookmark] = useState(false);
  const selectedCollectionId = new RegExp(/^\/dashboard\/collections\/([0-9a-f-]+)$/i).exec(pathname)?.[1];

  return (
    <aside
      id={id}
      className="flex h-dvh flex-col border-b border-ctp-surface1/40 bg-ctp-mantle/50 md:sticky md:top-0 md:w-72 md:shrink-0 md:self-start md:border-r md:border-b-0"
      onClick={(event) => {
        if (mobile && (event.target as HTMLElement).closest("a[href]")) onClose?.();
      }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-ctp-surface1/40 px-3 py-2">
        <Brand />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            aria-expanded={true}
            aria-controls={id}
            title="Close sidebar (⌘B)"
            className="inline-flex size-9 items-center justify-center rounded-md bg-ctp-surface0/60 text-ctp-subtext0 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
          >
            <PanelLeftClose className="size-4.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <nav aria-label="Dashboard sections" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button type="button" onClick={() => setCreatingBookmark(true)} className="flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-ctp-mauve px-3 py-2 text-sm font-normal text-ctp-base transition-colors hover:bg-ctp-lavender [&>svg]:rounded-md [&>svg]:bg-current/10 [&>svg]:p-0.5">
          <Plus className="size-4" aria-hidden="true" />
          New Bookmark
        </button>
        {menuSections.map((section) => (
          <div key={section.label} className="border-b border-ctp-surface1/40 pb-3 shadow-[0_1px_0_0_var(--color-ctp-base)]">
            <p className="mb-1 px-3 text-xs font-normal leading-normal text-ctp-subtext0">{section.label}</p>
            <div className="space-y-0.5">
              {section.items.map(({ label, href, icon: Icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`);

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-9 min-w-0 items-center gap-2 px-3 py-2 text-sm font-normal leading-normal transition-colors ${isActive ? "rounded-md bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext1 hover:rounded-md hover:bg-ctp-surface0/50 hover:text-ctp-text"}`}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
        <div>
          <p className="mb-1 px-3 text-xs font-normal leading-normal text-ctp-subtext0">
            Folders
          </p>
          <div className="space-y-0.5">
            <FolderLinks collections={collections} pathname={pathname} />
            {!collections.length && <p className="px-3 text-xs leading-normal text-ctp-subtext0">No folders yet</p>}
          </div>
        </div>
      </nav>
      <nav aria-label="Tools and help" className="mt-auto shrink-0 space-y-0.5 border-t border-ctp-surface1/40 px-3 pt-3 pb-2 shadow-[0_-1px_0_0_var(--color-ctp-base)]">
        <p className="mb-1 px-3 text-xs font-normal leading-normal text-ctp-subtext0">Tools</p>
        <Sheet
          side="right"
          title="Import browser bookmarks"
          description=""
          triggerLabel={<><Upload className="size-4 shrink-0" aria-hidden="true" />Import bookmarks</>}
          triggerClassName="flex min-h-9 w-full justify-start gap-2 rounded-none px-3 py-2 text-sm font-normal leading-normal text-ctp-subtext1 hover:rounded-md hover:bg-ctp-surface0/50 hover:text-ctp-text"
        >
          <BookmarkImportOptions />
        </Sheet>
        <Link href="/dashboard/mcp" aria-current={pathname === "/dashboard/mcp" ? "page" : undefined} className={`flex min-h-9 items-center gap-2 px-3 py-2 text-sm font-normal leading-normal transition-colors ${pathname === "/dashboard/mcp" ? "rounded-md bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext1 hover:rounded-md hover:bg-ctp-surface0/50 hover:text-ctp-text"}`}>
          <ModelContextProtocolDark width={16} height={16} className="size-4 shrink-0" aria-hidden="true" />
          MCP
        </Link>
      </nav>
      <div className="shrink-0 border-t border-ctp-surface1/40 p-2">
        <UserMenu expanded />
      </div>
      {creatingBookmark && (
        <EditorDialog title="New Bookmark" onClose={() => setCreatingBookmark(false)}>
          <BookmarkForm collections={collections} defaultCollectionId={selectedCollectionId} onSaved={() => setCreatingBookmark(false)} />
        </EditorDialog>
      )}
    </aside>
  );
}

function FolderLinks({ collections, pathname, parentId = null, ancestors = [] }: {
  collections: Collection[];
  pathname: string;
  parentId?: string | null;
  ancestors?: string[];
}) {
  const ids = new Set(collections.map((collection) => collection.id));
  return collections.filter((collection) =>
    (collection.parentId && ids.has(collection.parentId) ? collection.parentId : null) === parentId
    && !ancestors.includes(collection.id)
  ).map((collection) => {
    const href = `/dashboard/collections/${collection.id}`;
    const active = pathname === href;
    const hasChildren = collections.some((child) => child.parentId === collection.id);
    const link = (
      <Link href={href} aria-current={active ? "page" : undefined} className={`flex min-h-9 min-w-0 flex-1 items-center gap-3 px-3 py-2 text-sm leading-normal transition-colors ${active ? "rounded-md bg-ctp-surface0 font-normal text-ctp-text" : "text-ctp-subtext1 hover:rounded-md hover:bg-ctp-surface0/50 hover:text-ctp-text"}`}>
        <Folder aria-hidden="true" className="size-4 shrink-0" style={{ color: collectionColor(collection.id, collection.color) }} />
        <span className="truncate">{collection.name}</span>
      </Link>
    );
    if (!hasChildren) return <div key={collection.id}>{link}</div>;
    return (
        <details key={collection.id} className="[&[open]>summary>svg]:rotate-90">
          <summary className={`flex min-h-9 cursor-pointer list-none items-center rounded-md pl-4 text-ctp-subtext0 hover:bg-ctp-surface0/50 hover:text-ctp-text [&::-webkit-details-marker]:hidden ${active ? "bg-ctp-surface0" : ""}`}>
            <span className={`flex min-h-9 min-w-0 flex-1 items-center gap-3 px-3 py-2 text-sm leading-normal ${active ? "text-ctp-text" : "text-ctp-subtext1"}`}>
              <Folder aria-hidden="true" className="size-4 shrink-0" style={{ color: collectionColor(collection.id, collection.color) }} />
              <span className="truncate">{collection.name}</span>
            </span>
            <ChevronRight aria-hidden="true" className="mr-2 size-4 shrink-0 motion-safe:transition-transform" />
          </summary>
          <div className="ml-3 space-y-0.5 border-l border-ctp-surface1/60 pl-2">
            <FolderLinks collections={collections} pathname={pathname} parentId={collection.id} ancestors={[...ancestors, collection.id]} />
          </div>
        </details>
    );
  });
}
