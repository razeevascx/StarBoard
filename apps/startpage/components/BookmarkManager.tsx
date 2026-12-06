import { Tabs, TabsContent, TabsList, TabsTrigger } from './hangry-ui/components/tabs';
import { ArrowLeft, ChevronLeft, ChevronRight, Folder, StickyNote } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import type { FolderItem, BookmarkLink } from '../lib/bookmark';
import QuickLinks from './QuickLinks';
import NotesPanel from './NotesPanel';

const BOOKMARK_VIEW_KEY = 'starboard-bookmark-view';

interface BookmarkManagerProps {
  bookmarkLinks: BookmarkLink[];
  folders: FolderItem[];
  activeFolderId: string | null;
  onFolderSelect: (id: string) => void;
  layout: "cards" | "list";
  columns: 2 | 3 | 4;
  folderNavigation: "bottom" | "sidebar";
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
}

const BookmarkManager = memo(function BookmarkManager({
  bookmarkLinks,
  folders,
  activeFolderId,
  onFolderSelect,
  layout,
  columns,
  folderNavigation,
  sidebarOpen,
  onSidebarToggle,
}: BookmarkManagerProps) {
  const [notesOpen, setNotesOpen] = useState(() => localStorage.getItem(BOOKMARK_VIEW_KEY) === 'notes');
  const folderTabsRef = useRef<HTMLDivElement>(null);
  const [folderScroll, setFolderScroll] = useState({ left: false, right: false });
  const scrollFolderTabs = (amount: number) => folderTabsRef.current?.scrollBy({ left: amount, behavior: 'smooth' });
  useEffect(() => {
    const element = folderTabsRef.current;
    if (!element) return;
    const updateScrollState = () => setFolderScroll({
      left: element.scrollLeft > 0,
      right: element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
    });
    updateScrollState();
    element.addEventListener('scroll', updateScrollState, { passive: true });
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(element);
    return () => {
      element.removeEventListener('scroll', updateScrollState);
      observer.disconnect();
    };
  }, [folders.length]);

  useEffect(() => {
    localStorage.setItem(BOOKMARK_VIEW_KEY, notesOpen ? 'notes' : 'folders');
  }, [notesOpen]);

  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const visibleFolders = folders.filter((folder) => (folder.count ?? 0) > 0 &&
    (!folder.parentId || !byId.get(folder.parentId)?.parentId));
  const active = activeFolderId ? byId.get(activeFolderId) : undefined;
  const parent = active?.parentId ? byId.get(active.parentId) : undefined;
  const childFolders = folders.filter((folder) => folder.parentId === activeFolderId);
  const links = [
    ...childFolders.map((folder) => ({ id: folder.id, name: folder.title, isFolder: true })),
    ...bookmarkLinks,
  ];
  let selectedTabId = activeFolderId;
  const visited = new Set<string>();
  while (selectedTabId && !visibleFolders.some((folder) => folder.id === selectedTabId) && !visited.has(selectedTabId)) {
    visited.add(selectedTabId);
    selectedTabId = byId.get(selectedTabId)?.parentId ?? null;
  }
  const folderButtons = visibleFolders.map((folder) => (
    <TabsTrigger
      key={folder.id}
      value={folder.id}
      onKeyDown={(event) => {
        if (folderNavigation === 'sidebar' && event.key === 'Escape') {
          event.preventDefault();
          onSidebarToggle();
          document.getElementById('bookmark-sidebar-toggle')?.focus();
        }
      }}
      className="!min-h-7 min-w-0 shrink-0 flex-none gap-1 px-1.5 py-0.5 text-xs font-black tracking-wide"
    >
      <Folder className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 max-w-40 truncate" title={folder.title}>{folder.title}</span>
    </TabsTrigger>
  ));
  const notesTab = (
    <TabsTrigger value="notes" onClick={() => setNotesOpen(true)} className="!min-h-7 shrink-0 gap-1 px-1.5 py-0.5 text-xs font-black tracking-wide">
      <StickyNote className="size-3.5 shrink-0" aria-hidden="true" />
      Notes
    </TabsTrigger>
  );

  return (
    <Tabs
      value={notesOpen ? 'notes' : selectedTabId ?? ''}
      onValueChange={(value) => {
        if (value === 'notes') {
          setNotesOpen(true);
          return;
        }
        setNotesOpen(false);
        onFolderSelect(value);
      }}
      orientation={folderNavigation === 'sidebar' ? 'vertical' : 'horizontal'}
      className={`mx-auto min-h-0 w-full max-w-6xl flex-1 ${folderNavigation === 'bottom' ? 'pb-12' : ''}`}
    >
      <div
        id="bookmark-scroll-container"
        role="region"
        aria-label="Bookmarks"
        tabIndex={0}
        className="min-h-0 min-w-0 w-full flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-ctp-mauve"
      >
        {parent && !visibleFolders.some((folder) => folder.id === activeFolderId) && (
          <button type="button" onClick={() => onFolderSelect(parent.id)} className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm text-ctp-subtext1 hover:bg-ctp-surface0/50">
            <ArrowLeft aria-hidden="true" className="size-4" /> {parent.title}
          </button>
        )}
        {visibleFolders.map((folder) => (
          <TabsContent key={folder.id} value={folder.id}>
            {selectedTabId === folder.id && <QuickLinks links={links} onFolderClick={onFolderSelect} layout={layout} columns={columns} />}
          </TabsContent>
        ))}
        {!selectedTabId && <QuickLinks links={links} onFolderClick={onFolderSelect} layout={layout} columns={columns} />}
        <TabsContent value="notes">
          {notesOpen && <NotesPanel />}
        </TabsContent>
      </div>

      {folderNavigation === "sidebar" ? (
        <aside
          id="bookmark-sidebar"
          aria-label="Bookmark sidebar"
          hidden={!sidebarOpen}

          className="fixed top-16 left-0 z-60 flex h-[calc(100dvh-4rem)] min-h-0 w-44 flex-col overflow-hidden  backdrop-blur-xl hidden:hidden md:w-56"
        >

          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-3">
            <TabsList aria-label="Bookmark folders" className="w-full items-stretch justify-start gap-1 rounded-lg border border-ctp-surface1/50 bg-(--card)/60 p-1 shadow-sm backdrop-blur-xl">
              {folderButtons}
            </TabsList>
                <TabsList aria-label="Notes" className="mt-2 w-full justify-start rounded-lg border border-ctp-surface1/50 bg-(--card)/60 p-1 shadow-sm backdrop-blur-xl">
                  {notesTab}
                </TabsList>
          </div>
        </aside>
      ) : (
        <div className="fixed bottom-0 left-0 z-50 w-full border-t border-ctp-surface1/30 bg-ctp-mantle/30 backdrop-blur-xl">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto flex max-w-[min(100%,48rem)] items-center gap-1 px-2">
              <div className="flex h-10 min-w-0 flex-1 items-center gap-1 rounded-lg border border-ctp-surface1/50 bg-(--card)/60 p-1 shadow-sm backdrop-blur-xl">
                <button type="button" aria-label="Scroll folders left" disabled={!folderScroll.left} onClick={() => scrollFolderTabs(-192)} className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-ctp-surface1/50 bg-(--card)/60 text-ctp-subtext1 shadow-sm backdrop-blur-xl transition-colors hover:bg-ctp-surface0 hover:text-ctp-text disabled:pointer-events-none disabled:opacity-35">
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                </button>
                <div ref={folderTabsRef} className="min-w-0 flex-1 overscroll-x-contain overflow-x-auto no-scrollbar">
                  <TabsList aria-label="Bookmark folders" className="w-max max-w-none justify-start bg-transparent p-1">
                    {folderButtons}
                  </TabsList>
                </div>
                <button type="button" aria-label="Scroll folders right" disabled={!folderScroll.right} onClick={() => scrollFolderTabs(192)} className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-ctp-surface1/50 bg-(--card)/60 text-ctp-subtext1 shadow-sm backdrop-blur-xl transition-colors hover:bg-ctp-surface0 hover:text-ctp-text disabled:pointer-events-none disabled:opacity-35">
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <TabsList aria-label="Notes" className="h-10 shrink-0 rounded-lg border border-ctp-surface1/50 bg-(--card)/60 p-1 shadow-sm backdrop-blur-xl">
                {notesTab}
              </TabsList>
            </div>
          </div>
        </div>
      )}
    </Tabs>
  );
});

export default BookmarkManager;
