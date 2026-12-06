import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { listTrash } from "@/lib/library";
import { TrashView } from "@/components/dashboard/TrashView";

export const metadata: Metadata = { title: "Trash | StartBoard" };

export default async function TrashPage() {
  const { userId } = await auth();
  if (!userId) return null;
  const bookmarks = await listTrash(userId);
  return <TrashView bookmarks={bookmarks} />;
}
