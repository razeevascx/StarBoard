"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createCollection, deleteCollections, ensureProfile, updateCollections } from "@/lib/library";
import { COLLECTION_COLORS, validCollectionColor } from "@/lib/collection-colors";

export async function createCollectionAction(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("You must be signed in to create a collection.");

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const color = String(formData.get("color") ?? COLLECTION_COLORS[0].value);
  if (!name || name.length > 120 || description.length > 500) {
    throw new Error("Enter a collection name of up to 120 characters and a description of up to 500 characters.");
  }
  if (!validCollectionColor(color)) throw new Error("Choose a valid collection color.");

  const user = await currentUser();
  await ensureProfile({
    clerkUserId: userId,
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    displayName: user?.fullName ?? user?.username ?? null,
  });
  await createCollection(userId, name, description || null, color);
  revalidatePath("/dashboard/collections");
  return { ok: true };
}

export async function deleteCollectionsAction(ids: string[]) {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: "You must be signed in." };
  if (!ids.length || ids.length > 1000 || ids.some((id) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) {
    return { ok: false, error: "Invalid collection selection." };
  }
  try {
    await deleteCollections(userId, ids);
    revalidatePath("/dashboard/collections");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete the selected collections." };
  }
}

export async function updateCollectionsAction(ids: string[], formData: FormData) {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: "You must be signed in." };
  if (!ids.length || ids.length > 1000 || ids.some((id) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) {
    return { ok: false, error: "Invalid collection selection." };
  }
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const color = String(formData.get("color") ?? "");
  if (!name || name.length > 120 || description.length > 500 || !validCollectionColor(color)) {
    return { ok: false, error: "Enter a valid name, description, and color." };
  }
  try {
    await updateCollections(userId, ids, name, description || null, color);
    revalidatePath("/dashboard/collections");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update the collection. Try another name." };
  }
}
