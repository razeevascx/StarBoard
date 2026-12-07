import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { CollectionsView } from "@/components/dashboard/CollectionsView";
import { listCollections } from "@/lib/library";

export const metadata: Metadata = { title: "Collections | StartBoard" };

export default function CollectionsPage() {
  return (
    <Suspense
      fallback={
        <div role="status" className="py-12 text-center text-sm text-ctp-subtext0">
          Loading collections…
        </div>
      }
    >
      <CollectionsContent />
    </Suspense>
  );
}

async function CollectionsContent() {
  const { userId } = await auth.protect();
  const collections = await listCollections(userId);
  return <CollectionsView collections={collections} />;
}
