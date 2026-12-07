import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { listTrash, listTrashedCollections } from "@/lib/library";
import { TrashView } from "@/components/dashboard/TrashView";
import { withSitePreview } from "@/lib/preview";

export const metadata: Metadata = { title: "Trash | StartBoard" };

export default function TrashPage() {
  return (
    <Suspense
      fallback={
        <div role="status" className="py-12 text-center text-sm text-ctp-subtext0">
          Loading trash…
        </div>
      }
    >
      <TrashContent />
    </Suspense>
  );
}

async function TrashContent() {
  const { userId } = await auth.protect();
  const [bookmarks, collections] = await Promise.all([listTrash(userId), listTrashedCollections(userId)]);
  return <TrashView bookmarks={bookmarks.map(withSitePreview)} collections={collections} />;
}
