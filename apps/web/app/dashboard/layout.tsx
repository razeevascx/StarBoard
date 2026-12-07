import type { Metadata } from "next";
import type { ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { listCollections } from "@/lib/library";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  const collections = getDashboardCollections();
  return <DashboardShell collections={collections}>{children}</DashboardShell>;
}

async function getDashboardCollections() {
  const { userId } = await auth();
  return userId ? listCollections(userId) : [];
}
