import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { CollectionsView } from "@/components/dashboard/CollectionsView";
import { listCollections } from "@/lib/library";

export const metadata: Metadata = { title: "Collections | StartBoard" };

export default async function CollectionsPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const collections = await listCollections(userId);
  return <CollectionsView collections={collections} />;
}
