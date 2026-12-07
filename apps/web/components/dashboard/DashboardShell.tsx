"use client";

import { Suspense, use, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { PanelLeftOpen } from "./pika-icons";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import type { Collection } from "@/lib/library";

const STORAGE_KEY = "starboard:sidebar";
const CHANGE_EVENT = "starboard:sidebar-change";
const DESKTOP_QUERY = "(min-width: 48rem)";

function subscribeViewport(callback: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "closed";
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return true;
}

function subscribe(callback: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function setSidebarOpen(next: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "open" : "closed");
  } catch {
    // Ignore storage errors (e.g. private mode quota)
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function SidebarFallback({ mobile = false }: { mobile?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={
        mobile
          ? "h-dvh w-full bg-ctp-mantle"
          : "hidden h-dvh w-72 shrink-0 border-r border-ctp-surface1/40 bg-ctp-mantle/50 md:block"
      }
    />
  );
}

export function DashboardShell({
  collections,
  children,
}: Readonly<{
  collections: Promise<Collection[]>;
  children: ReactNode;
}>) {
  const open = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const desktop = useSyncExternalStore(subscribeViewport, getDesktopSnapshot, getServerSnapshot);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const sidebarId = useId();
  const drawerOpen = !desktop && mobileOpen;
  const mobileSidebarId = `${sidebarId}-mobile`;

  useEffect(() => {
    if (desktop) setMobileOpen(false);
  }, [desktop]);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    if (drawerOpen && !drawer.open) drawer.showModal();
    if (!drawerOpen && drawer.open) drawer.close();
  }, [drawerOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "b") {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      if (desktop) setSidebarOpen(!getSnapshot());
      else setMobileOpen((current) => !current);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [desktop]);

  return (
    <div className="flex min-h-screen flex-col bg-ctp-base text-ctp-text">
      <div className="flex w-full flex-1 flex-col md:flex-row">
        {open && (
          <div className="hidden md:contents">
            <Suspense fallback={<SidebarFallback />}>
              <SidebarWithCollections
                id={sidebarId}
                collections={collections}
                onClose={() => setSidebarOpen(false)}
              />
            </Suspense>
          </div>
        )}
        <dialog
          ref={drawerRef}
          id={mobileSidebarId}
          aria-label="Dashboard navigation"
          onClose={() => setMobileOpen(false)}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
              event.currentTarget.close();
            }
          }}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overscroll-contain border-0 bg-ctp-mantle p-0 text-ctp-text backdrop:overflow-hidden backdrop:bg-ctp-crust/70 backdrop:overscroll-contain"
        >
          <Suspense fallback={<SidebarFallback mobile />}>
            <SidebarWithCollections collections={collections} onClose={() => drawerRef.current?.close()} mobile />
          </Suspense>
        </dialog>
        <main className="relative min-w-0 flex-1 px-4 pb-20 pt-20 sm:px-8 sm:pb-24 sm:pt-24 md:pt-2 md:pb-2">
          {(!desktop || !open) && (
            <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-ctp-surface1/40 bg-ctp-base px-4 py-3 md:inset-auto md:left-4 md:top-3 md:justify-start md:border-0 md:bg-transparent md:p-0">
            <Brand showWordmark={false} />
            <button
              type="button"
              onClick={() => desktop ? setSidebarOpen(true) : setMobileOpen(true)}
              aria-label="Open sidebar"
              aria-expanded={drawerOpen}
              aria-controls={desktop ? sidebarId : mobileSidebarId}
              title="Open sidebar (⌘B)"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-ctp-surface1/70 bg-ctp-mantle/90 text-ctp-subtext1 shadow-sm backdrop-blur-sm transition-colors hover:border-ctp-mauve/60 hover:bg-ctp-surface0 hover:text-ctp-text"
            >
              <PanelLeftOpen className="size-4.5" aria-hidden="true" />
            </button>
            </div>
          )}
          <div className="relative mx-auto min-h-[calc(100dvh-10rem)] w-full max-w-6xl rounded-xl border border-ctp-surface1/60 bg-ctp-mantle/50 p-4 shadow-sm sm:min-h-[calc(100dvh-12rem)] sm:p-6 md:min-h-[calc(100dvh-1rem)]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarWithCollections({
  collections,
  ...props
}: Readonly<{
  collections: Promise<Collection[]>;
  id?: string;
  onClose?: () => void;
  mobile?: boolean;
}>) {
  return <DashboardSidebar {...props} collections={use(collections)} />;
}
