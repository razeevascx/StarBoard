import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { BookmarksView } from "@/components/dashboard/BookmarksView";
import { listBookmarks, listCollections } from "@/lib/library";

export const metadata: Metadata = { title: "Bookmarks | StartBoard" };

export default async function BookmarksPage() {
  const { userId } = await auth();
  if (!userId) return null;
  const [bookmarks, collections] = await Promise.all([listBookmarks(userId), listCollections(userId)]);

  return <BookmarksView bookmarks={bookmarks} collections={collections} />;
}
