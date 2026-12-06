import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import Greeting from '../components/Greeting';
import Navbar from '../components/Navbar';
import Clock from '../components/Clock';
import BookmarkManager from '../components/BookmarkManager';

import Box from '../components/Box';
import { cn } from '../lib/cn';
import { checkPermissions, extensionApi, requestPermission, removePermission, type PermissionState } from '../lib/browser';
import {
  fetchInitialBookmarks,
  toBookmarkLinks,
  supportsBookmarks,
  selectBookmarkFolder,
  type BookmarkLink,
  type FolderItem,
} from '../lib/bookmark';
import {
  addQuickLink as createQuickLink,
  loadQuickLinks,
  removeQuickLink as deleteQuickLink,
  saveQuickLinks,
  updateQuickLink as modifyQuickLink,
} from '../lib/quicklinks';
  import type { LinkItem } from '../lib/quicklinks';
import {
  getBackgroundStyle,
  loadConfig,
  saveConfig,
  updateConfigValue,
} from '../lib/settings';
import type { AppConfig } from './types';
import { getThemeStyle } from '../lib/themes';

const Settings = lazy(() => import('../components/Settings'));
const SAMPLE_BOOKMARK_NODES = [
  { id: 's1', title: 'MDN', url: 'https://developer.mozilla.org' },
  { id: 's2', title: 'Stack Overflow', url: 'https://stackoverflow.com' },
  { id: 's3', title: 'GitHub', url: 'https://github.com' },
  { id: 's4', title: 'News', url: 'https://news.ycombinator.com' },
] as chrome.bookmarks.BookmarkTreeNode[];

export default function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(() => new URLSearchParams(window.location.search).get('settings') === 'account');
  const [browserBookmarks, setBrowserBookmarks] = useState<chrome.bookmarks.BookmarkTreeNode[]>([]);
  const [topLevelFolders, setTopLevelFolders] = useState<FolderItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [quickLinks, setQuickLinks] = useState<LinkItem[]>(() => {
    return loadQuickLinks();
  });
  const [hasPermission, setHasPermission] = useState<PermissionState>({
    bookmarks: false,
  });

  const [config, setConfig] = useState<AppConfig>(() => loadConfig());

  useEffect(() => {
    document.documentElement.style.fontSize = `${config.interfaceScale}%`;
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [config.interfaceScale]);

  const handlePermissionStateChange = useCallback((perm: 'bookmarks') => {
    setHasPermission((prev) => ({ ...prev, [perm]: true }));
  }, []);

  const handlePermissionRevoked = useCallback((perm: 'bookmarks') => {
    setHasPermission((prev) => ({ ...prev, [perm]: false }));
    if (perm === 'bookmarks') {
      setTopLevelFolders([]);
      setActiveFolderId(null);
      setBrowserBookmarks([]);
    }
  }, []);

  const handleFolderSelect = useCallback((id: string) => {
    selectBookmarkFolder(id, setActiveFolderId, setBrowserBookmarks, () => {});
  }, []);

  const handlePermissionToggle = useCallback((perm: 'bookmarks', enabled: boolean) => {
    if (enabled) {
      requestPermission(
        perm,
        () => {
          if (perm === 'bookmarks') {
            fetchInitialBookmarks(setTopLevelFolders, setActiveFolderId, setBrowserBookmarks, () => {});
          }
        },
        handlePermissionStateChange,
        () => {
          // If permission is denied, we should also ensure the component is hidden if it was just being enabled
          if (perm === 'bookmarks') {
             setConfig(prev => ({ ...prev, showBookmarks: false }));
          }
        }
      );
      return;
    }

    removePermission(
      perm,
      () => {},
      handlePermissionRevoked,
    );
  }, [handlePermissionRevoked, handlePermissionStateChange]);

  useEffect(() => {
    checkPermissions(setHasPermission);
  }, []);

  useEffect(() => {
    const api = extensionApi;
    if (!api?.storage?.local || !supportsBookmarks()) return;
    void api.storage.local.get('bookmarkPermissionPromptPending').then((stored) => {
      if (!stored.bookmarkPermissionPromptPending) return;
      setIsSettingsOpen(true);
      void api.storage.local.remove('bookmarkPermissionPromptPending');
    });
  }, []);

  useEffect(() => {
    if (config.showBookmarks) {
      if (hasPermission.bookmarks && supportsBookmarks()) {
        fetchInitialBookmarks(setTopLevelFolders, setActiveFolderId, setBrowserBookmarks, () => {});
        return;
      }

      // Bookmarks not available or permission missing — use sample data
      let cancelled = false;
      queueMicrotask(() => {
        if (cancelled) return;
        const sampleFolder = { id: 'sample', title: 'Sample Bookmarks', count: SAMPLE_BOOKMARK_NODES.length };
        setTopLevelFolders([sampleFolder]);
        setActiveFolderId(sampleFolder.id);
        setBrowserBookmarks(SAMPLE_BOOKMARK_NODES);
      });
      return () => { cancelled = true; };
    }
  }, [hasPermission, config.showBookmarks]);

  useEffect(() => {
    const bookmarksApi = extensionApi?.bookmarks;
    if (!config.showBookmarks || !hasPermission.bookmarks || !bookmarksApi) return;

    let refreshTimer: number | undefined;
    const refreshBookmarks = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        fetchInitialBookmarks(setTopLevelFolders, setActiveFolderId, setBrowserBookmarks, () => {});
      }, 100);
    };

    bookmarksApi.onCreated?.addListener(refreshBookmarks);
    bookmarksApi.onRemoved?.addListener(refreshBookmarks);
    bookmarksApi.onChanged?.addListener(refreshBookmarks);
    bookmarksApi.onMoved?.addListener(refreshBookmarks);
    bookmarksApi.onChildrenReordered?.addListener(refreshBookmarks);

    return () => {
      window.clearTimeout(refreshTimer);
      bookmarksApi.onCreated?.removeListener(refreshBookmarks);
      bookmarksApi.onRemoved?.removeListener(refreshBookmarks);
      bookmarksApi.onChanged?.removeListener(refreshBookmarks);
      bookmarksApi.onMoved?.removeListener(refreshBookmarks);
      bookmarksApi.onChildrenReordered?.removeListener(refreshBookmarks);
    };
  }, [config.showBookmarks, hasPermission.bookmarks]);

  useEffect(() => {
    saveConfig(config);
  }, [config]);

  useEffect(() => {
    saveQuickLinks(quickLinks);
  }, [quickLinks]);

  const handleAddQuickLink = useCallback((name: string, url: string) => {
    setQuickLinks((prev) => createQuickLink(prev, name, url));
  }, []);

  const handleRemoveQuickLink = useCallback((id: string) => {
    setQuickLinks((prev) => deleteQuickLink(prev, id));
  }, []);

  const handleUpdateQuickLink = useCallback((id: string, name: string, url: string) => {
    setQuickLinks((prev) => modifyQuickLink(prev, id, name, url));
  }, []);

  const bookmarkLinks = useMemo<BookmarkLink[]>(
    () => toBookmarkLinks(browserBookmarks),
    [browserBookmarks],
  );

  const updateConfig = useCallback((key: keyof AppConfig, value: AppConfig[keyof AppConfig]) => {
    if (key === 'showBookmarks' && value === true) {
      // If browser bookmark API exists, request permission when enabling.
      if (supportsBookmarks() && !hasPermission.bookmarks) {
        handlePermissionToggle('bookmarks', true);
      }
      // If bookmarks API not available, still allow enabling to show sample bookmarks.
    }
    setConfig((prev) => updateConfigValue(prev, key, value));
  }, [hasPermission.bookmarks, handlePermissionToggle]);

  const backgroundStyle = useMemo(() => getBackgroundStyle(config), [config]);


  const handleSettingsOpen = useCallback(() => setIsSettingsOpen(true), []);
  const handleSettingsClose = useCallback(() => setIsSettingsOpen(false), []);
  const handleHomeClick = useCallback(() => {
    document.getElementById('bookmark-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const hasBookmarkSidebar = config.showBookmarks && config.folderNavigation === 'sidebar' && (hasPermission.bookmarks || topLevelFolders.length > 0);
  const toggleSidebar = () => setSidebarOpen((open) => !open);

  return (
    <main
      data-custom-image={config.customBackgroundEnabled && config.bgType === 'image' && Boolean(config.bgValue)}
      className={cn(
        "group/page relative isolate flex h-dvh flex-col text-ctp-text selection:bg-ctp-mauve/30 overflow-hidden pt-16 transition-all duration-700",
        config.bgType === "gradient" &&
          "from-ctp-mantle via-ctp-base to-ctp-base",
      )}
      style={{
        ...getThemeStyle(config.theme),
        backgroundColor: backgroundStyle.backgroundColor,
      }}
    >
      {config.customBackgroundEnabled && config.bgType === 'image' && config.bgValue && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-16 -z-10"
          style={{ ...backgroundStyle, filter: `blur(${config.backgroundBlur}px)`, opacity: config.backgroundOpacity / 100 }}
        />
      )}
      <Navbar
        showSidebarToggle={hasBookmarkSidebar}
        sidebarOpen={sidebarOpen}
        onSidebarToggle={toggleSidebar}
        onSettingsClick={handleSettingsOpen}
        onHomeClick={handleHomeClick}
        quickLinks={quickLinks}
      />

      <Suspense fallback={null}>
        <Settings
          isOpen={isSettingsOpen}
          onClose={handleSettingsClose}
          config={config}
          updateConfig={updateConfig}
          hasPermission={hasPermission}
          onTogglePermission={handlePermissionToggle}
          quickLinks={quickLinks}
          onAddQuickLink={handleAddQuickLink}
          onRemoveQuickLink={handleRemoveQuickLink}
          onUpdateQuickLink={handleUpdateQuickLink}
        />
      </Suspense>

      <Box className="flex min-h-0 w-full flex-1 flex-col items-center gap-10 px-8 pt-8 relative z-10">
        {(config.showGreeting || config.showClock) && (
          <div className="flex shrink-0 flex-col items-center group-data-[custom-image=true]/page:image-clock-text">
            {config.showGreeting && <Greeting />}
            {config.showClock && <Clock />}
          </div>
        )}

        {config.showBookmarks && (hasPermission.bookmarks || topLevelFolders.length > 0) && (
          <BookmarkManager
            bookmarkLinks={bookmarkLinks}
            folders={topLevelFolders}
            activeFolderId={activeFolderId}
            onFolderSelect={handleFolderSelect}
            layout={config.bookmarkLayout}
            columns={config.bookmarkColumns}
            folderNavigation={config.folderNavigation}
            sidebarOpen={sidebarOpen}
            onSidebarToggle={toggleSidebar}
          />
        )}
      </Box>
    </main>
  );
}
