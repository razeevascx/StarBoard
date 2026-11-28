"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, PanelLeftClose } from "lucide-react";
import { ModelContextProtocolDark } from "@ridemountainpig/svgl-react";
import { Brand } from "@/components/Brand";
import { UserMenu } from "@/components/UserMenu";
import { collectionColor } from "@/lib/collection-colors";
import type { Collection } from "@/lib/library";

const menuSections = [
  {
    label: "Main menu",
    items: [
      { label: "Bookmarks", href: "/dashboard/bookmarks", icon: "M6 4h12v17l-6-4-6 4V4Z" },
      { label: "Collections", href: "/dashboard/collections", icon: "M3 7V4h6l2 3h10v13H3V7Z" },
    ],
  },
];

export function DashboardSidebar({
  collections,
  id,
  onClose,
  mobile = false,
}: {
  collections: Collection[];
  id?: string;
  onClose?: () => void;
  mobile?: boolean;
}) {
  const pathname = usePathname();

  return (
    <aside
      id={id}
      className="flex h-dvh flex-col border-b border-ctp-surface1/40 bg-ctp-mantle/50 md:sticky md:top-0 md:w-64 md:shrink-0 md:self-start md:border-r md:border-b-0"
      onClick={(event) => {
        if (mobile && (event.target as HTMLElement).closest("a[href]")) onClose?.();
      }}
    >
      <div className="flex items-center justify-between gap-2 px-5 py-6">
        <Brand />
        {onClose && (
          <button
            type="button"
            autoFocus={mobile}
            onClick={onClose}
            aria-label="Close sidebar"
            aria-expanded={true}
            aria-controls={id}
            title="Close sidebar (⌘B)"
            className="inline-flex size-9 items-center justify-center rounded-md text-ctp-subtext0 transition-colors hover:bg-ctp-surface0 hover:text-ctp-text"
          >
            <PanelLeftClose className="size-4.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <nav aria-label="Dashboard sections" className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4">
        {menuSections.map((section) => (
          <div key={section.label}>
            <p className="mb-2 px-3 text-xs font-medium leading-normal text-ctp-subtext0">{section.label}</p>
            <div className="space-y-1">
              {section.items.map(({ label, href, icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`);

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-11 min-w-0 items-center gap-3 px-3 py-3 text-sm font-semibold leading-normal transition-colors ${isActive ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext1 hover:bg-ctp-surface0/50 hover:text-ctp-text"}`}
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d={icon} />
                    </svg>
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
        <details open className="group/folders">
          <summary className="mb-2 flex min-h-9 cursor-pointer list-none items-center gap-2 rounded-md px-3 text-xs font-medium leading-normal text-ctp-subtext0 hover:bg-ctp-surface0/50 hover:text-ctp-text focus-visible:outline-2 focus-visible:outline-ctp-mauve [&::-webkit-details-marker]:hidden">
            <ChevronRight className="size-3.5 shrink-0 group-open/folders:rotate-90" aria-hidden="true" />
            Folders
          </summary>
          <div className="ml-5 space-y-1 border-l border-ctp-surface1/60 pl-2">
            <FolderLinks collections={collections} pathname={pathname} />
            {!collections.length && <p className="px-3 text-xs leading-normal text-ctp-subtext0">No folders yet</p>}
          </div>
        </details>
        <div>
          <p className="mb-2 px-3 text-xs font-medium leading-normal text-ctp-subtext0">Tools</p>
          <div className="space-y-1">
            <Link href="/dashboard/mcp" aria-current={pathname === "/dashboard/mcp" ? "page" : undefined} className={`flex min-h-11 items-center gap-3 px-3 py-3 text-sm font-semibold leading-normal transition-colors ${pathname === "/dashboard/mcp" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext1 hover:bg-ctp-surface0/50 hover:text-ctp-text"}`}>
              <ModelContextProtocolDark width={16} height={16} className="size-4 shrink-0" aria-hidden="true" />
              MCP
            </Link>
            <Link href="/dashboard/trash" aria-current={pathname === "/dashboard/trash" ? "page" : undefined} className={`flex min-h-11 items-center gap-3 px-3 py-3 text-sm font-semibold leading-normal transition-colors ${pathname === "/dashboard/trash" ? "bg-ctp-mauve/15 text-ctp-mauve" : "text-ctp-subtext1 hover:bg-ctp-surface0/50 hover:text-ctp-text"}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" /></svg>
              Trash
            </Link>
          </div>
        </div>
      </nav>
      <div className="mt-auto shrink-0 px-4 pb-3">
        <Link href="/#faq" className="flex min-h-11 items-center gap-3 px-3 py-3 text-sm font-medium text-ctp-subtext1 transition-colors hover:bg-ctp-surface0/50 hover:text-ctp-text">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5M12 16h.01" />
          </svg>
          Help
        </Link>
      </div>
      <div className="shrink-0 border-t border-ctp-surface1/40 p-2">
        <UserMenu expanded />
      </div>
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
      <Link href={href} aria-current={active ? "page" : undefined} className={`flex min-h-10 min-w-0 flex-1 items-center gap-3 px-3 py-2 text-sm leading-normal transition-colors ${active ? "bg-ctp-surface0 font-medium text-ctp-text" : "text-ctp-subtext1 hover:bg-ctp-surface0/50 hover:text-ctp-text"}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke={collectionColor(collection.id, collection.color)} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7V4h6l2 3h10v13H3V7Z" /></svg>
        <span className="truncate">{collection.name}</span>
      </Link>
    );
    if (!hasChildren) return <div key={collection.id}>{link}</div>;
    return (
        <details key={collection.id} className="[&[open]>summary>svg]:rotate-90">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-md text-ctp-subtext0 hover:bg-ctp-surface0/50 hover:text-ctp-text [&::-webkit-details-marker]:hidden">
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 motion-safe:transition-transform" />
            {link}
          </summary>
          <div className="ml-3 space-y-1 border-l border-ctp-surface1/60 pl-2">
            <FolderLinks collections={collections} pathname={pathname} parentId={collection.id} ancestors={[...ancestors, collection.id]} />
          </div>
        </details>
    );
  });
}
