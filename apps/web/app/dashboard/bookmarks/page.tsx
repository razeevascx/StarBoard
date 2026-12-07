import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { BookmarksView } from "@/components/dashboard/BookmarksView";
import { listBookmarks, listCollections } from "@/lib/library";
import { withSitePreview } from "@/lib/preview";

export const metadata: Metadata = { title: "Bookmarks | StartBoard" };

export default function BookmarksPage() {
  return (
    <Suspense
      fallback={
        <div role="status" className="py-12 text-center text-sm text-ctp-subtext0">
          Loading bookmarks…
        </div>
      }
    >
      <BookmarksContent />
    </Suspense>
  );
}

async function BookmarksContent() {
  const { userId } = await auth.protect();
  const [bookmarks, collections] = await Promise.all([listBookmarks(userId), listCollections(userId)]);

  return <BookmarksView bookmarks={bookmarks.map(withSitePreview)} collections={collections} />;
}
