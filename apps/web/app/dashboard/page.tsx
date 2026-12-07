import type { Metadata } from "next";
import { Suspense } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { AccountButton } from "@/components/dashboard/AccountButton";
import { InstallButton } from "@/components/InstallButton";
import { SectionHeading } from "@/components/SectionHeading";
import Link from "next/link";
import { BookmarkCard, BookmarkCardFallback } from "@/components/dashboard/BookmarkCard";
import { listBookmarks, listCollections } from "@/lib/library";
import { withSitePreview } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Dashboard | StartBoard",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const { userId } = await auth.protect();
  const user = await currentUser();
  const [bookmarks, collections] = await Promise.all([
    listBookmarks(userId),
    listCollections(userId),
  ]);
  const recentBookmarks = bookmarks.slice(0, 6).map(withSitePreview);
  const name = user?.firstName || user?.username;

  return (
    <>
        <SectionHeading
          as="h1"
          id="dashboard-title"
          title={name ? `Welcome, ${name}!` : "Welcome to StartBoard."}
          description="Make yourself at home. Set up your browser and manage your account in one place."
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <DashboardCard title="Your next tab starts here" description="Install the StartBoard extension to keep your favorite links and bookmarks close whenever you open a new tab.">
            <InstallButton>Get the extension</InstallButton>
          </DashboardCard>
          <DashboardCard title="Your account" description="Update your profile, manage your sign-in methods, and review your active sessions.">
            {user?.primaryEmailAddress?.emailAddress ? (
              <p className="mb-5 break-all text-sm text-ctp-subtext0">{user.primaryEmailAddress.emailAddress}</p>
            ) : null}
            <AccountButton />
          </DashboardCard>
        </div>
        <section aria-labelledby="recent-bookmarks-title" className="mt-10">
          <div className="flex items-center justify-between gap-4">
            <h2 id="recent-bookmarks-title" className="text-xl font-semibold tracking-tight">Recent bookmarks</h2>
            <Link href="/dashboard/bookmarks" className="text-sm text-ctp-mauve hover:text-ctp-lavender hover:underline underline-offset-4">View all</Link>
          </div>
          {recentBookmarks.length ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {recentBookmarks.map((bookmark) => (
                <Suspense key={bookmark.id} fallback={<BookmarkCardFallback />}>
                  <BookmarkCard bookmark={bookmark} collections={collections} />
                </Suspense>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm leading-6 text-ctp-subtext0">Your saved bookmarks will appear here. Use the plus button to add your first link, or sync them from the extension.</p>
          )}
        </section>
    </>
  );
}

function DashboardFallback() {
  return (
    <div role="status" className="space-y-10">
        <span className="sr-only">Loading dashboard</span>
        <div aria-hidden="true" className="h-12 w-64 animate-pulse rounded bg-ctp-surface0/50" />
        <div aria-hidden="true" className="grid gap-5 lg:grid-cols-2">
          <div className="h-48 animate-pulse rounded-xl bg-ctp-surface0/40" />
          <div className="h-48 animate-pulse rounded-xl bg-ctp-surface0/40" />
        </div>
        <div aria-hidden="true">
          <div className="h-7 w-48 animate-pulse rounded bg-ctp-surface0/50" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="h-44 animate-pulse rounded-xl bg-ctp-surface0/40" />
            <div className="h-44 animate-pulse rounded-xl bg-ctp-surface0/40" />
            <div className="h-44 animate-pulse rounded-xl bg-ctp-surface0/40" />
          </div>
        </div>
    </div>
  );
}
