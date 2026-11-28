import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { SectionHeading } from "@/components/SectionHeading";
import { BookmarkCard } from "@/components/dashboard/BookmarkCard";
import { BracketCard } from "@/components/hangry-ui/components/bracket-card";
import { FolderCard } from "@/components/dashboard/FolderCard";
import { collectionColor } from "@/lib/collection-colors";
import Link from "next/link";
import { getCollectionWithBookmarks, listCollections } from "@/lib/library";

export const metadata: Metadata = { title: "Collection | StartBoard" };

export default async function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  if (!userId) return null;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const [data, collections] = await Promise.all([getCollectionWithBookmarks(userId, id), listCollections(userId)]);
  if (!data) notFound();
  const subfolders = collections.filter((collection) => collection.parentId === data.collection.id);
  const current = data.collection;
  const parent = collections.find((collection) => collection.id === current?.parentId);

  return (
    <>
      {parent && <Link href={`/dashboard/collections/${parent.id}`} className="mb-4 inline-block text-sm text-ctp-mauve hover:underline">← {parent.name}</Link>}
      <SectionHeading as="h1" id="collection-title" title={data.collection.name} description={data.collection.description || "Bookmarks in this folder."} />
      {subfolders.length > 0 && (
        <section aria-label="Subfolders" className="mt-6">
          <h2 className="mb-4 text-sm font-medium text-ctp-subtext0">Subfolders</h2>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {subfolders.map((folder) => (
              <li key={folder.id}><FolderCard href={`/dashboard/collections/${folder.id}`} name={folder.name} description={folder.description} bookmarkCount={folder.bookmarkCount} color={collectionColor(folder.id, folder.color)} /></li>
            ))}
          </ul>
        </section>
      )}
      {data.bookmarks.length ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.bookmarks.map((bookmark) => <BookmarkCard key={bookmark.id} bookmark={bookmark} collections={collections} />)}
        </ul>
      ) : (
        <BracketCard variant="brackets" className="mt-5">
          <p className="py-8 text-center text-sm text-muted-foreground">
            {subfolders.length ? "No bookmarks saved directly in this folder." : "No bookmarks in this collection yet."}
          </p>
        </BracketCard>
      )}
    </>
  );
}
