import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { CollectionView } from "@/components/dashboard/CollectionView";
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

  return <CollectionView collection={current} bookmarks={data.bookmarks} collections={collections} subfolders={subfolders} />;
}
